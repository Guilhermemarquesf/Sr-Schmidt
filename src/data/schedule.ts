export interface DaySchedule {
  dayIndex: number; // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  label: string;
  shortLabel: string;
  open: string | null; // "HH:MM"
  close: string | null; // "HH:MM"
  note?: string;
}

export const WEEKLY_SCHEDULE: DaySchedule[] = [
  { dayIndex: 1, label: 'Segunda-feira', shortLabel: 'Seg', open: '09:00', close: '20:00' },
  { dayIndex: 2, label: 'Terça-feira', shortLabel: 'Ter', open: '09:00', close: '20:00' },
  { dayIndex: 3, label: 'Quarta-feira', shortLabel: 'Qua', open: '09:00', close: '20:00' },
  { dayIndex: 4, label: 'Quinta-feira', shortLabel: 'Qui', open: '08:00', close: '20:00' },
  { dayIndex: 5, label: 'Sexta-feira', shortLabel: 'Sex', open: '08:00', close: '21:00', note: 'Serviço noturno' },
  { dayIndex: 6, label: 'Sábado', shortLabel: 'Sáb', open: '07:00', close: '18:00' },
  { dayIndex: 0, label: 'Domingo', shortLabel: 'Dom', open: null, close: null },
];

export const SCHEDULE_BY_DAY: Record<number, DaySchedule> = WEEKLY_SCHEDULE.reduce(
  (acc, item) => {
    acc[item.dayIndex] = item;
    return acc;
  },
  {} as Record<number, DaySchedule>
);

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateDaySlots(dayIndex: number, stepMinutes = 30): string[] {
  const schedule = SCHEDULE_BY_DAY[dayIndex];
  if (!schedule || !schedule.open || !schedule.close) {
    return [];
  }
  const start = toMinutes(schedule.open);
  const end = toMinutes(schedule.close);
  const slots: string[] = [];
  // Last slot starts 30 minutes before closing
  for (let t = start; t <= end - stepMinutes; t += stepMinutes) {
    slots.push(fromMinutes(t));
  }
  return slots;
}

export function getDayIndexFromIsoDate(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
}

export function formatIsoDatePtBr(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(date);
}
