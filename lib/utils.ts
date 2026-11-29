import dayjs from 'dayjs';

// Same month: "Jun 16–22" | Different month: "Jun 28 – Jul 4"
export function formatDateRange(
  startDate: string | Date,
  endDate: string | Date
): string {
  const start = dayjs(startDate);
  const end = dayjs(endDate);

  if (start.isSame(end, 'month')) {
    return `${start.format('MMM D')}–${end.format('D')}`;
  }
  return `${start.format('MMM D')} – ${end.format('MMM D')}`;
}

// Format date to "MMM" (e.g., "Jun")
export function formatMonth(date: string | Date): string {
  return dayjs(date).format('MMM').toUpperCase();
}

// Format date to "D" (e.g., "16")
export function formatDay(date: string | Date): string {
  return dayjs(date).format('D');
}

// Format date to "ddd" (e.g., "Mon")
export function formatWeekday(date: string | Date): string {
  return dayjs(date).format('ddd').toUpperCase();
}