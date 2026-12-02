import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Scissors,
  Trash2,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatIsoDatePtBr,
  generateDaySlots,
  getDayIndexFromIsoDate,
  SCHEDULE_BY_DAY,
  toMinutes,
} from '../data/schedule';
import {
  BARBERSHOP_INFO,
  buildWhatsAppBookingUrl,
  buildWhatsAppMessageText,
  SERVICES_CATALOG,
} from '../data/services';

import type { LegalTab } from './LegalModal';

interface AvailabilityResponse {
  date: string;
  dayLabel: string;
  open: string | null;
  close: string | null;
  isClosed: boolean;
  totalSlots: number;
  availableSlots: string[];
  bookedCount: number;
}

interface StoredBooking {
  id: string;
  cancelCode: string;
  date: string;
  time: string;
  serviceId: string;
  serviceName: string;
  clientName: string;
  clientPhone: string;
  notes: string;
  localOnly?: boolean;
}

interface BookingSectionProps {
  selectedServiceId: string;
  onSelectServiceId: (id: string) => void;
  onOpenLegal?: (tab: LegalTab) => void;
}

const STORAGE_KEY = 'sr_schmidt_bookings_v1';
const LOCAL_SIM_KEY = 'sr_schmidt_local_slots_v1';

function getBrazilNowClient(): { date: string; minutes: number } {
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

function readLocalBookedMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(LOCAL_SIM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalBookedMap(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(LOCAL_SIM_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function computeLocalAvailability(dateStr: string): AvailabilityResponse {
  const dayIndex = getDayIndexFromIsoDate(dateStr);
  const schedule = SCHEDULE_BY_DAY[dayIndex];
  const allSlots = generateDaySlots(dayIndex, 30);
  const localMap = readLocalBookedMap();
  const bookedTimes = new Set(localMap[dateStr] ?? []);
  const brazilNow = getBrazilNowClient();
  const isToday = dateStr === brazilNow.date;
  const isPast = dateStr < brazilNow.date;

  const availableSlots = isPast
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

function getUpcomingDays(count = 14) {
  const days: {
    iso: string;
    dayNum: string;
    monthShort: string;
    weekdayShort: string;
    isSunday: boolean;
  }[] = [];

  const brazilToday = getBrazilNowClient().date;
  const [y, m, day] = brazilToday.split('-').map(Number);

  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(y, m - 1, day + i, 12, 0, 0));
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    const weekdayShort = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      timeZone: 'UTC',
    })
      .format(d)
      .replace('.', '');
    const monthShort = new Intl.DateTimeFormat('pt-BR', {
      month: 'short',
      timeZone: 'UTC',
    })
      .format(d)
      .replace('.', '');

    days.push({
      iso,
      dayNum: dd,
      monthShort,
      weekdayShort: i === 0 ? 'Hoje' : weekdayShort,
      isSunday: d.getUTCDay() === 0,
    });
  }
  return days;
}

function formatPhoneBr(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function BookingSection({
  selectedServiceId,
  onSelectServiceId,
  onOpenLegal,
}: BookingSectionProps) {
  const upcomingDays = useMemo(() => getUpcomingDays(14), []);
  const firstOpenDay = useMemo(
    () => upcomingDays.find((d) => !d.isSunday)?.iso ?? upcomingDays[0].iso,
    [upcomingDays]
  );

  const [selectedDate, setSelectedDate] = useState<string>(firstOpenDay);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [usingLocalFallback, setUsingLocalFallback] = useState<boolean>(false);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [lgpdAccepted, setLgpdAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [confirmedBooking, setConfirmedBooking] = useState<StoredBooking | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [myBookings, setMyBookings] = useState<StoredBooking[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const selectedService = useMemo(
    () =>
      SERVICES_CATALOG.find((s) => s.id === selectedServiceId) ??
      SERVICES_CATALOG[0],
    [selectedServiceId]
  );

  const persistMyBookings = useCallback((next: StoredBooking[]) => {
    setMyBookings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const hasAutoSkippedToday = useRef(false);

  const fetchAvailability = useCallback(
    async (dateIso: string) => {
      setLoadingSlots(true);
      try {
        const res = await fetch(`/api/availability?date=${encodeURIComponent(dateIso)}`);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Fallback to local simulation');
        }
        const data: AvailabilityResponse = await res.json();
        setUsingLocalFallback(false);

        if (
          !hasAutoSkippedToday.current &&
          dateIso === firstOpenDay &&
          data.availableSlots.length === 0
        ) {
          hasAutoSkippedToday.current = true;
          const nextOpen = upcomingDays.find((d) => d.iso > dateIso && !d.isSunday);
          if (nextOpen) {
            setSelectedDate(nextOpen.iso);
            return;
          }
        }
        hasAutoSkippedToday.current = true;

        setAvailability(data);
        setSelectedTime((prev) =>
          prev && data.availableSlots.includes(prev) ? prev : ''
        );
      } catch {
        setUsingLocalFallback(true);
        const localData = computeLocalAvailability(dateIso);

        if (
          !hasAutoSkippedToday.current &&
          dateIso === firstOpenDay &&
          localData.availableSlots.length === 0
        ) {
          hasAutoSkippedToday.current = true;
          const nextOpen = upcomingDays.find((d) => d.iso > dateIso && !d.isSunday);
          if (nextOpen) {
            setSelectedDate(nextOpen.iso);
            return;
          }
        }
        hasAutoSkippedToday.current = true;

        setAvailability(localData);
        setSelectedTime((prev) =>
          prev && localData.availableSlots.includes(prev) ? prev : ''
        );
      } finally {
        setLoadingSlots(false);
      }
    },
    [firstOpenDay, upcomingDays]
  );

  useEffect(() => {
    fetchAvailability(selectedDate);
  }, [selectedDate, fetchAvailability]);

  // Real-time SSE subscription so booked slots disappear immediately across all users
  useEffect(() => {
    if (usingLocalFallback) return;
    const source = new EventSource('/api/availability/stream');
    const onUpdate = (event: MessageEvent) => {
      try {
        const updated: AvailabilityResponse = JSON.parse(event.data);
        if (updated.date === selectedDate) {
          setAvailability(updated);
          setSelectedTime((prev) =>
            prev && !updated.availableSlots.includes(prev) ? '' : prev
          );
        }
      } catch {
        // Ignore malformed event
      }
    };
    source.addEventListener('availability', onUpdate as EventListener);
    return () => {
      source.removeEventListener('availability', onUpdate as EventListener);
      source.close();
    };
  }, [selectedDate, usingLocalFallback]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!selectedTime) {
      setSubmitError('Escolha um horário disponível acima antes de confirmar.');
      return;
    }
    const cleanPhoneDigits = clientPhone.replace(/\D/g, '');
    if (clientName.trim().length < 2) {
      setSubmitError('Informe seu nome completo.');
      return;
    }
    if (cleanPhoneDigits.length < 10) {
      setSubmitError('Informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (!lgpdAccepted) {
      setSubmitError('Confirme o consentimento LGPD para prosseguir com a pré-reserva.');
      return;
    }

    setSubmitting(true);

    try {
      if (!usingLocalFallback) {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            date: selectedDate,
            time: selectedTime,
            serviceId: selectedService.id,
            serviceName: selectedService.name,
            clientName: clientName.trim(),
            clientPhone: cleanPhoneDigits,
            notes: notes.trim(),
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (!res.ok) {
            if (data.availability) {
              setAvailability(data.availability);
              setSelectedTime('');
            }
            setSubmitError(data.error || 'Não foi possível concluir o agendamento.');
            return;
          }

          if (data.availability) {
            setAvailability(data.availability);
          }

          const saved: StoredBooking = data.booking;
          setConfirmedBooking(saved);
          persistMyBookings([saved, ...myBookings]);
          setSelectedTime('');
          setNotes('');
          return;
        }
      }

      // Local simulation path
      const currentAvail = computeLocalAvailability(selectedDate);
      if (!currentAvail.availableSlots.includes(selectedTime)) {
        setAvailability(currentAvail);
        setSelectedTime('');
        setSubmitError('Este horário acabou de ser reservado. Escolha outro disponível.');
        return;
      }

      const localMap = readLocalBookedMap();
      const dayBooked = localMap[selectedDate] ?? [];
      localMap[selectedDate] = [...dayBooked, selectedTime];
      writeLocalBookedMap(localMap);

      const savedLocal: StoredBooking = {
        id: `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        cancelCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
        date: selectedDate,
        time: selectedTime,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        clientName: clientName.trim(),
        clientPhone: cleanPhoneDigits,
        notes: notes.trim(),
        localOnly: true,
      };

      setAvailability(computeLocalAvailability(selectedDate));
      setConfirmedBooking(savedLocal);
      persistMyBookings([savedLocal, ...myBookings]);
      setSelectedTime('');
      setNotes('');
    } catch {
      // Fallback to local booking if network drops mid-submit
      const localMap = readLocalBookedMap();
      const dayBooked = localMap[selectedDate] ?? [];
      if (!dayBooked.includes(selectedTime)) {
        localMap[selectedDate] = [...dayBooked, selectedTime];
        writeLocalBookedMap(localMap);
      }
      const savedLocal: StoredBooking = {
        id: `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        cancelCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
        date: selectedDate,
        time: selectedTime,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        clientName: clientName.trim(),
        clientPhone: cleanPhoneDigits,
        notes: notes.trim(),
        localOnly: true,
      };
      setAvailability(computeLocalAvailability(selectedDate));
      setConfirmedBooking(savedLocal);
      persistMyBookings([savedLocal, ...myBookings]);
      setSelectedTime('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking: StoredBooking) => {
    try {
      if (!booking.localOnly && !usingLocalFallback) {
        const res = await fetch(
          `/api/bookings/${encodeURIComponent(booking.id)}?code=${encodeURIComponent(
            booking.cancelCode
          )}`,
          { method: 'DELETE' }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.availability && booking.date === selectedDate) {
            setAvailability(data.availability);
          }
        }
      } else {
        const localMap = readLocalBookedMap();
        if (localMap[booking.date]) {
          localMap[booking.date] = localMap[booking.date].filter(
            (t) => t !== booking.time
          );
          writeLocalBookedMap(localMap);
        }
        if (booking.date === selectedDate) {
          setAvailability(computeLocalAvailability(selectedDate));
        }
      }

      persistMyBookings(myBookings.filter((b) => b.id !== booking.id));
      if (confirmedBooking?.id === booking.id) {
        setConfirmedBooking(null);
      }
    } catch {
      // Ignore transient network error
    }
  };

  const handleCopyWhatsAppText = async (booking: StoredBooking) => {
    const text = buildWhatsAppMessageText({
      bookingId: booking.id,
      serviceName: booking.serviceName,
      dateLabel: formatIsoDatePtBr(booking.date),
      time: booking.time,
      clientName: booking.clientName,
      clientPhone: formatPhoneBr(booking.clientPhone),
      notes: booking.notes,
    });

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(booking.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section
      id="agendamento"
      className="border-t border-[#F4EFE6]/10 bg-[#12100E] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-[#F4EFE6]/10 pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#C89B54] uppercase">
              Agenda Online · WhatsApp Integrado
            </p>
            <h2
              className="font-display mt-3 text-3xl font-bold tracking-wide text-[#F4EFE6] uppercase sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Reserve seu horário{' '}
              <span className="font-editorial font-normal italic text-[#DFB775] normal-case">
                em tempo real
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C7BFB4] sm:text-base">
              Escolha o serviço, a data e o horário livre. Assim que você confirma, o horário
              sai automaticamente da agenda para outros clientes e gera a mensagem pronta
              para enviar via WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C7BFB4] tabular-nums">
            <span>Seg–Qua 09:00–20:00</span>
            <span aria-hidden="true">·</span>
            <span>Sex até 21:00</span>
            <span aria-hidden="true">·</span>
            <span>Sáb 07:00–18:00</span>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 sm:gap-8 lg:grid-cols-12">
          {/* Left column: Service, Date & Live Slots */}
          <div className="min-w-0 space-y-6 sm:space-y-8 lg:col-span-7">
            {/* 1. Service selector */}
            <div className="rounded-xl border border-[#F4EFE6]/10 bg-[#181512] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="booking-service-select"
                  className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase"
                >
                  <Scissors className="h-4 w-4 shrink-0 text-[#C89B54]" />
                  01. Escolha o serviço
                </label>
                <span className="text-xs text-[#C89B54] tabular-nums">
                  Duração: {selectedService.duration}
                </span>
              </div>

              <select
                id="booking-service-select"
                value={selectedService.id}
                onChange={(e) => onSelectServiceId(e.target.value)}
                className="mt-3 w-full max-w-full truncate rounded-lg border border-[#F4EFE6]/15 bg-[#0B0A09] px-3.5 py-3 text-sm text-[#F4EFE6] transition-colors focus:border-[#C89B54] focus:outline-none sm:px-4"
              >
                {SERVICES_CATALOG.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} ({service.duration})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Date selector */}
            <div className="rounded-xl border border-[#F4EFE6]/10 bg-[#181512] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  <Calendar className="h-4 w-4 shrink-0 text-[#C89B54]" />
                  02. Selecione a data
                </p>
                <span className="text-xs capitalize text-[#C7BFB4]">
                  {formatIsoDatePtBr(selectedDate)}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
                {upcomingDays.map((day) => {
                  const isSelected = day.iso === selectedDate;
                  return (
                    <button
                      key={day.iso}
                      type="button"
                      disabled={day.isSunday}
                      onClick={() => setSelectedDate(day.iso)}
                      className={`flex min-h-[64px] min-w-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-1 py-2 text-center transition-colors duration-150 ${
                        day.isSunday
                          ? 'cursor-not-allowed border-[#F4EFE6]/5 bg-[#0B0A09]/40 text-[#C7BFB4]/35'
                          : isSelected
                            ? 'border-[#C89B54] bg-[#C89B54] text-[#0B0A09]'
                            : 'border-[#F4EFE6]/10 bg-[#0B0A09] text-[#F4EFE6] hover:border-[#C89B54]/50'
                      }`}
                    >
                      <span
                        className={`truncate text-[10px] uppercase sm:text-[11px] ${
                          isSelected ? 'font-semibold text-[#0B0A09]/80' : 'text-[#C7BFB4]'
                        }`}
                      >
                        {day.weekdayShort}
                      </span>
                      <span className="font-display text-base font-bold leading-tight tabular-nums sm:text-lg">
                        {day.dayNum}
                      </span>
                      <span
                        className={`truncate text-[9px] uppercase sm:text-[10px] ${
                          isSelected ? 'text-[#0B0A09]/80' : 'text-[#C7BFB4]'
                        }`}
                      >
                        {day.isSunday ? 'Fechado' : day.monthShort}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Live Available Time Slots */}
            <div className="rounded-xl border border-[#F4EFE6]/10 bg-[#181512] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  <Clock className="h-4 w-4 shrink-0 text-[#C89B54]" />
                  03. Horários disponíveis
                </p>

                {availability && !availability.isClosed && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7BFB4] tabular-nums">
                    <span className="font-medium text-[#DFB775]">
                      {availability.availableSlots.length}{' '}
                      {availability.availableSlots.length === 1
                        ? 'horário livre'
                        : 'horários livres'}
                    </span>
                    {availability.bookedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{availability.bookedCount} já reservados</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {loadingSlots ? (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-11 animate-pulse rounded-lg bg-[#0B0A09]"
                    />
                  ))}
                </div>
              ) : availability?.isClosed ? (
                <p className="mt-4 text-sm text-[#C7BFB4]">
                  Aos domingos a barbearia está fechada. Escolha de segunda a sábado acima.
                </p>
              ) : availability && availability.availableSlots.length === 0 ? (
                <div className="mt-4 rounded-lg border border-[#F4EFE6]/10 bg-[#0B0A09] p-4">
                  <p className="text-sm text-[#F4EFE6]">
                    Todos os horários disponíveis para esta data já foram preenchidos.
                  </p>
                  <p className="mt-1 text-xs text-[#C7BFB4]">
                    Selecione outro dia no calendário acima para visualizar novos horários.
                  </p>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5">
                  <AnimatePresence mode="popLayout">
                    {availability?.availableSlots.map((slot) => {
                      const active = selectedTime === slot;
                      return (
                        <motion.button
                          layout
                          key={slot}
                          type="button"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.2 }}
                          onClick={() => setSelectedTime(slot)}
                          className={`min-h-[44px] min-w-0 cursor-pointer rounded-lg border px-2 py-2 text-sm font-medium tabular-nums transition-colors duration-150 sm:px-3 ${
                            active
                              ? 'border-[#C89B54] bg-[#C89B54] font-semibold text-[#0B0A09]'
                              : 'border-[#F4EFE6]/12 bg-[#0B0A09] text-[#F4EFE6] hover:border-[#C89B54]/60'
                          }`}
                        >
                          {slot}
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

          {/* Right column: Client details & WhatsApp Confirmation */}
          <div className="min-w-0 lg:col-span-5">
            {confirmedBooking ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-[#C89B54]/40 bg-[#181512] p-5 sm:p-7"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C89B54]" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wider text-[#C89B54] uppercase">
                      Horário Reservado · {confirmedBooking.id}
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[#F4EFE6] uppercase">
                      Tudo pronto, {confirmedBooking.clientName.split(' ')[0]}
                    </h3>
                    <p className="mt-1 text-sm text-[#C7BFB4]">
                      O horário das{' '}
                      <strong className="text-[#F4EFE6] tabular-nums">
                        {confirmedBooking.time}
                      </strong>{' '}
                      saiu da agenda. Agora envie os dados no WhatsApp da barbearia para
                      confirmar sua presença.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-y border-[#F4EFE6]/10 py-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-[#C7BFB4]">Serviço</span>
                    <span className="text-right font-medium text-[#F4EFE6]">
                      {confirmedBooking.serviceName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-[#C7BFB4]">Data</span>
                    <span className="text-right capitalize font-medium text-[#F4EFE6]">
                      {formatIsoDatePtBr(confirmedBooking.date)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-[#C7BFB4]">Horário</span>
                    <span className="font-semibold text-[#DFB775] tabular-nums">
                      {confirmedBooking.time}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <a
                    href={buildWhatsAppBookingUrl({
                      bookingId: confirmedBooking.id,
                      serviceName: confirmedBooking.serviceName,
                      dateLabel: formatIsoDatePtBr(confirmedBooking.date),
                      time: confirmedBooking.time,
                      clientName: confirmedBooking.clientName,
                      clientPhone: formatPhoneBr(confirmedBooking.clientPhone),
                      notes: confirmedBooking.notes,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#C89B54] px-5 py-3.5 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Confirmar via WhatsApp
                  </a>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopyWhatsAppText(confirmedBooking)}
                      className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F4EFE6]/15 bg-[#0B0A09] px-3 py-2 text-xs font-medium text-[#F4EFE6] transition-colors hover:border-[#C89B54]/60"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedId === confirmedBooking.id ? 'Copiado!' : 'Copiar texto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="min-h-[44px] cursor-pointer rounded-lg border border-[#F4EFE6]/15 bg-transparent px-3 py-2 text-xs font-medium text-[#C7BFB4] transition-colors hover:text-[#F4EFE6]"
                    >
                      Novo agendamento
                    </button>
                  </div>

                  <p className="pt-1 text-xs leading-relaxed text-[#C7BFB4]">
                    Se o atendimento automático do WhatsApp perguntar qual serviço você
                    deseja, responda com{' '}
                    <strong className="text-[#F4EFE6]">
                      {confirmedBooking.serviceName}
                    </strong>{' '}
                    e informe o horário escolhido ({confirmedBooking.time}).
                  </p>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-[#F4EFE6]/10 bg-[#181512] p-5 sm:p-7"
              >
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  <User className="h-4 w-4 shrink-0 text-[#C89B54]" />
                  04. Seus dados para confirmação
                </p>

                <div className="mt-5 rounded-lg border border-[#F4EFE6]/10 bg-[#0B0A09] p-4 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="shrink-0 text-[#C7BFB4]">Serviço</span>
                    <span className="min-w-0 truncate text-right font-medium text-[#F4EFE6]">
                      {selectedService.name}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="shrink-0 text-[#C7BFB4]">Data e Horário</span>
                    <span className="text-right font-semibold text-[#DFB775] tabular-nums">
                      {selectedTime
                        ? `${selectedDate.split('-').reverse().join('/')} às ${selectedTime}`
                        : 'Selecione um horário'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-medium text-[#C7BFB4]"
                    >
                      Nome completo
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Ex: Gabriel Oliveira"
                      className="mt-1.5 w-full rounded-lg border border-[#F4EFE6]/15 bg-[#0B0A09] px-4 py-3 text-sm text-[#F4EFE6] placeholder:text-[#C7BFB4]/50 focus:border-[#C89B54] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="block text-xs font-medium text-[#C7BFB4]"
                    >
                      Seu WhatsApp (com DDD)
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(formatPhoneBr(e.target.value))}
                      placeholder="(31) 99999-9999"
                      className="mt-1.5 w-full rounded-lg border border-[#F4EFE6]/15 bg-[#0B0A09] px-4 py-3 text-sm text-[#F4EFE6] tabular-nums placeholder:text-[#C7BFB4]/50 focus:border-[#C89B54] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-notes"
                      className="block text-xs font-medium text-[#C7BFB4]"
                    >
                      Observação (opcional)
                    </label>
                    <textarea
                      id="client-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Degradê navalhado + barba na toalha quente"
                      className="mt-1.5 w-full resize-none rounded-lg border border-[#F4EFE6]/15 bg-[#0B0A09] px-4 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#C7BFB4]/50 focus:border-[#C89B54] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#F4EFE6]/10 bg-[#0B0A09]/70 p-3">
                  <input
                    id="lgpd-consent"
                    type="checkbox"
                    checked={lgpdAccepted}
                    onChange={(e) => setLgpdAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#C89B54]"
                  />
                  <label
                    htmlFor="lgpd-consent"
                    className="cursor-pointer text-xs leading-relaxed text-[#C7BFB4]"
                  >
                    Autorizo o uso do meu nome e WhatsApp exclusivamente para gerenciar esta
                    pré-reserva, sem compartilhamento com terceiros, conforme a{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegal?.('privacidade')}
                      className="cursor-pointer font-semibold text-[#DFB775] underline underline-offset-2 hover:text-[#F4EFE6]"
                    >
                      Política de Privacidade (LGPD)
                    </button>
                    .
                  </label>
                </div>

                {submitError && (
                  <p role="alert" className="mt-4 text-xs font-medium text-red-400">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedTime}
                  className="mt-5 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C89B54] px-6 py-3.5 text-xs font-bold tracking-wider text-[#0B0A09] uppercase transition-colors hover:bg-[#DFB775] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <MessageCircle className="h-4 w-4" />
                  {submitting ? 'Reservando horário...' : 'Confirmar via WhatsApp'}
                </button>

                <p className="mt-3 text-center text-xs text-[#C7BFB4]">
                  Coletamos apenas os dados necessários · Sem cobrança online. O horário
                  sai automaticamente da agenda após confirmar.
                </p>
              </form>
            )}

            {/* Saved local bookings so user can review, reopen WhatsApp or cancel to free the slot */}
            {myBookings.length > 0 && (
              <div className="mt-6 rounded-xl border border-[#F4EFE6]/10 bg-[#15120F] p-5">
                <p className="text-xs font-semibold tracking-wider text-[#F4EFE6] uppercase">
                  Seus horários reservados
                </p>
                <div className="mt-3 space-y-3">
                  {myBookings.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 border-t border-[#F4EFE6]/10 pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F4EFE6]">
                          {item.serviceName}
                        </p>
                        <p className="text-xs text-[#C7BFB4] tabular-nums">
                          {item.date.split('-').reverse().join('/')} · {item.time} ·{' '}
                          {item.id}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppBookingUrl({
                            bookingId: item.id,
                            serviceName: item.serviceName,
                            dateLabel: formatIsoDatePtBr(item.date),
                            time: item.time,
                            clientName: item.clientName,
                            clientPhone: formatPhoneBr(item.clientPhone),
                            notes: item.notes,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir WhatsApp do agendamento ${item.id}`}
                          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#F4EFE6]/15 text-[#C89B54] transition-colors hover:border-[#C89B54]"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(item)}
                          title="Cancelar e liberar horário"
                          aria-label={`Cancelar agendamento ${item.id}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#F4EFE6]/15 text-[#C7BFB4] transition-colors hover:border-red-400/50 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
