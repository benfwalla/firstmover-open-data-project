/** Display an observed count per calendar day, including days with zero matches. */
export function formatCalendarDayAverage(total: number, days: number): string {
  const average = total / days;
  const rounded = Math.round(average * 10) / 10;
  if (total > 0 && rounded === 0) return '<0.1';
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** Homepage sample: rounded 10th–60th percentiles of 30-day studio/1BR asking rents (Dec 24, 2026). */
export function forecastPriceDefaults(compact: boolean) {
  return compact ? { minPrice: '2900', maxPrice: '4400' } : { minPrice: '2500', maxPrice: '5000' };
}
