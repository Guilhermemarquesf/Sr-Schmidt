import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  generateDaySlots,
  getDayIndexFromIsoDate,
  SCHEDULE_BY_DAY,
  toMinutes,
} from './src/data/schedule.ts';

export interface BookingRecord {
  id: string;
  cancelCode: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  serviceId: string;
  serviceName: string;
  clientName: string;
  clientPhone: string;
  notes: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BOOKINGS_FILE)) {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function readBookings(): BookingRecord[] {
  ensureStorage();
  try {
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings: BookingRecord[]): void {
  ensureStorage();
  const tmpFile = `${BOOKINGS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(bookings, null, 2), 'utf-8');
  fs.renameSync(tmpFile, BOOKINGS_FILE);
}

function getBrazilNow(): { date: string; minutes: number } {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const date = `${map.year}-${map.month}-${map.day}`;
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  return { date, minutes: hour * 60 + minute };
}

function isValidIsoDate(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

function computeAvailability(dateStr: string) {
  const dayIndex = getDayIndexFromIsoDate(dateStr);
  const schedule = SCHEDULE_BY_DAY[dayIndex];
  const allSlots = generateDaySlots(dayIndex, 30);
  const bookings = readBookings();
  const bookedTimes = new Set(
    bookings.filter((b) => b.date === dateStr).map((b) => b.time)
  );
  const brazilNow = getBrazilNow();
  const isToday = dateStr === brazilNow.date;
  const isPastDate = dateStr < brazilNow.date;

  const availableSlots = isPastDate
    ? []
    : allSlots.filter((slot) => {
        if (bookedTimes.has(slot)) return false;
        if (isToday && toMinutes(slot) <= brazilNow.minutes + 15) return false;
        return true;
      });

  return {
    date: dateStr,
    dayLabel: schedule?.label ?? '',
    open: schedule?.open ?? null,
    close: schedule?.close ?? null,
    isClosed: !schedule?.open,
    totalSlots: allSlots.length,
    availableSlots,
    bookedCount: bookedTimes.size,
  };
}

// Connected SSE listeners for live availability push
const sseClients = new Set<express.Response>();

function broadcastAvailabilityUpdate(dateStr: string): void {
  const payload = JSON.stringify(computeAvailability(dateStr));
  for (const res of sseClients) {
    res.write(`event: availability\ndata: ${payload}\n\n`);
  }
}

async function startServer() {
  ensureStorage();
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/availability', (req, res) => {
    const dateParam = typeof req.query.date === 'string' ? req.query.date : getBrazilNow().date;
    if (!isValidIsoDate(dateParam)) {
      res.status(400).json({ error: 'Data inválida. Use o formato YYYY-MM-DD.' });
      return;
    }
    res.json(computeAvailability(dateParam));
  });

  app.get('/api/availability/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    sseClients.add(res);
    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/bookings', (req, res) => {
    const { date, time, serviceId, serviceName, clientName, clientPhone, notes } = req.body ?? {};

    if (!date || !isValidIsoDate(String(date))) {
      res.status(400).json({ error: 'Selecione uma data válida.' });
      return;
    }
    if (!time || typeof time !== 'string' || !/^\d{2}:\d{2}$/.test(time)) {
      res.status(400).json({ error: 'Selecione um horário válido.' });
      return;
    }
    const cleanName = typeof clientName === 'string' ? clientName.trim() : '';
    const cleanPhone = typeof clientPhone === 'string' ? clientPhone.replace(/\D/g, '') : '';
    const cleanServiceName = typeof serviceName === 'string' ? serviceName.trim() : '';
    const cleanServiceId = typeof serviceId === 'string' ? serviceId.trim() : '';
    const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 280) : '';

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Informe seu nome completo.' });
      return;
    }
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      res.status(400).json({ error: 'Informe um WhatsApp válido com DDD.' });
      return;
    }
    if (!cleanServiceName) {
      res.status(400).json({ error: 'Selecione um serviço.' });
      return;
    }

    const availability = computeAvailability(date);
    if (availability.isClosed) {
      res.status(400).json({ error: 'A barbearia não abre neste dia.' });
      return;
    }
    if (!availability.availableSlots.includes(time)) {
      res.status(409).json({
        error: 'Este horário acabou de ser reservado. Escolha outro horário disponível.',
        availability,
      });
      return;
    }

    const bookings = readBookings();
    const record: BookingRecord = {
      id: `SCH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      cancelCode: crypto.randomBytes(4).toString('hex').toUpperCase(),
      date,
      time,
      serviceId: cleanServiceId || 'custom',
      serviceName: cleanServiceName,
      clientName: cleanName.slice(0, 80),
      clientPhone: cleanPhone,
      notes: cleanNotes,
      createdAt: new Date().toISOString(),
    };

    bookings.push(record);
    writeBookings(bookings);

    const updatedAvailability = computeAvailability(date);
    broadcastAvailabilityUpdate(date);

    res.status(201).json({
      booking: record,
      availability: updatedAvailability,
    });
  });

  app.delete('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    const cancelCode = typeof req.query.code === 'string' ? req.query.code.trim() : '';
    if (!cancelCode) {
      res.status(400).json({ error: 'Código de cancelamento obrigatório.' });
      return;
    }

    const bookings = readBookings();
    const targetIndex = bookings.findIndex(
      (b) => b.id === id && b.cancelCode === cancelCode
    );
    if (targetIndex === -1) {
      res.status(404).json({ error: 'Agendamento não encontrado ou código inválido.' });
      return;
    }

    const [removed] = bookings.splice(targetIndex, 1);
    writeBookings(bookings);
    broadcastAvailabilityUpdate(removed.date);

    res.json({
      cancelled: true,
      date: removed.date,
      time: removed.time,
      availability: computeAvailability(removed.date),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Sr Schmidt Barbearia server running on http://localhost:${PORT}`);
  });
}

startServer();
