export function formatDuration(totalMinutes?: number | string | null) {
  const minutes = Number(totalMinutes ?? 0);
  if (!Number.isFinite(minutes) || minutes <= 0) return '0min';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}min`;
  if (!rest) return `${hours}h`;
  return `${hours}h ${rest}min`;
}

export function durationToMinutes(hours: string | number, minutes: string | number) {
  const h = Math.max(0, Number(hours) || 0);
  const m = Math.max(0, Number(minutes) || 0);
  return h * 60 + m;
}

export function splitDuration(totalMinutes?: number | string | null) {
  const value = Number(totalMinutes ?? 0);
  if (!Number.isFinite(value) || value <= 0) return { hours: '0', minutes: '0' };
  return { hours: String(Math.floor(value / 60)), minutes: String(value % 60) };
}
