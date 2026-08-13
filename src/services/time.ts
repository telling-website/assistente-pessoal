// Toda a agenda é pensada no horário de Brasília, mas o processo (local ou
// Render) pode rodar em qualquer fuso do servidor — por isso tudo aqui usa
// Intl com timeZone explícito em vez de Date.getHours()/getDay() cru.
const TIMEZONE = 'America/Sao_Paulo';

const WEEKDAY_MAP: Record<string, string> = {
  Sunday: 'Domingo',
  Monday: 'Segunda',
  Tuesday: 'Terça',
  Wednesday: 'Quarta',
  Thursday: 'Quinta',
  Friday: 'Sexta',
  Saturday: 'Sábado',
};

export function getBrasiliaWeekday(date: Date = new Date()): string {
  const enWeekday = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, weekday: 'long' }).format(date);
  return WEEKDAY_MAP[enWeekday] ?? 'Domingo';
}

export function getBrasiliaMinutesSinceMidnight(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return hour * 60 + minute;
}

export function msUntilNextBrasiliaMidnight(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const second = Number(parts.find((p) => p.type === 'second')?.value || 0);
  const secondsSinceMidnight = hour * 3600 + minute * 60 + second;
  return (24 * 3600 - secondsSinceMidnight) * 1000;
}

export function parseStartMinutes(scheduledTime: string): number | null {
  const match = scheduledTime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

export function parseTimeRange(scheduledTime: string): { start: number; end: number } | null {
  const match = scheduledTime.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const start = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  const end = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
  if (end <= start) return null; // bloco atravessa a meia-noite, não avaliamos
  return { start, end };
}
