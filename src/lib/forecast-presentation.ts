/** Display an observed count per calendar day, including days with zero matches. */
export function formatCalendarDayAverage(total: number, days: number): string {
  const average = total / days;
  const rounded = Math.round(average * 10) / 10;
  if (total > 0 && rounded === 0) return '<0.1';
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 1 });
}
