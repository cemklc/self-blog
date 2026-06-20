const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseISODate(iso: string): Date {
  // Parse as local-date noon to avoid timezone-shift surprises.
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function formatDayLabel(iso: string): string {
  const d = parseISODate(iso);
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDayShort(iso: string): string {
  const d = parseISODate(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${MONTH_SHORT[d.getMonth()]}`;
}

export function formatRange(startISO: string, endISO: string): string {
  const a = parseISODate(startISO);
  const b = parseISODate(endISO);
  const sameYear = a.getFullYear() === b.getFullYear();
  const sameMonth = sameYear && a.getMonth() === b.getMonth();
  if (sameMonth) {
    return `${a.getDate()}–${b.getDate()} ${MONTH_SHORT[a.getMonth()]} ${a.getFullYear()}`;
  }
  if (sameYear) {
    return `${a.getDate()} ${MONTH_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTH_SHORT[b.getMonth()]} ${a.getFullYear()}`;
  }
  return `${formatDayLabel(startISO)} – ${formatDayLabel(endISO)}`;
}

export function dayNumberFor(tripStart: string, dayDate: string): number {
  const a = parseISODate(tripStart).getTime();
  const b = parseISODate(dayDate).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24)) + 1;
}
