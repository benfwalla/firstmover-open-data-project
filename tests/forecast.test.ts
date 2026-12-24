import { test, expect } from 'bun:test';
import { budgetCaps, forecastParameters, parseForecastCriteria, toForecastResult } from '../src/lib/forecast';

const input = { neighborhoods: ['Williamsburg'], minPrice: 0, maxPrice: 4000, bedrooms: [1], minBathroom: 0 };
const row = { total: 18, matching_days: 9, extra_250: 20, extra_500: 25, comparison_total: 43, start_date: '2026-12-10', end_date: '2026-12-23' };

test('deduplicates criteria and preserves filters when comparing', () => {
  const criteria = parseForecastCriteria({ ...input, neighborhoods: ['Williamsburg', 'Williamsburg'], comparisonNeighborhoods: ['Bushwick', 'Bushwick'], bedrooms: [1, 1] });
  expect(forecastParameters(criteria)).toEqual([['Williamsburg'], 0, 4000, [1], 0, ['Bushwick'], 4250, 4500]);
  expect(toForecastResult(row, criteria)).toEqual({
    averageListingsPerDay: 2, total: 18, matchingDays: 9, days: 14,
    startDate: '2026-12-10', endDate: '2026-12-23',
    budgetOptions: [{ maxPrice: 4250, total: 20 }, { maxPrice: 4500, total: 25 }],
    comparisonTotal: 43,
  });
});

test('true zero is distinct from unavailable or absent comparison', () => {
  const criteria = parseForecastCriteria(input);
  const zero = toForecastResult({ ...row, total: 0, matching_days: 0, extra_250: 0, extra_500: 0 }, criteria);
  expect(zero.total).toBe(0);
  expect(zero.matchingDays).toBe(0);
  expect(zero.averageListingsPerDay).toBeNull();
  expect(zero.comparisonTotal).toBeNull();
  const comparison = toForecastResult({ ...row, comparison_total: 0 }, parseForecastCriteria({ ...input, comparisonNeighborhoods: ['Bushwick'] }));
  expect(comparison.comparisonTotal).toBe(0);
});

test('budget options do not exceed maximum permitted rent', () => {
  expect(budgetCaps(99_500)).toEqual([99_750, 100_000]);
  expect(budgetCaps(99_700)).toEqual([99_950]);
  expect(budgetCaps(100_000)).toEqual([]);
});

test('rejects malformed search and invalid comparison, rather than returning zero', () => {
  for (const bad of [null, [], {}, { ...input, neighborhoods: ['not real'] }, { ...input, maxPrice: -1 }, { ...input, maxPrice: 100001 }, { ...input, bedrooms: [1.5] }, { ...input, minBathroom: 2.5 }, { ...input, comparisonNeighborhoods: [] }, { ...input, comparisonNeighborhoods: ['unknown'] }]) {
    expect(() => parseForecastCriteria(bad)).toThrow();
  }
});
test('rejects malformed aggregate response', () => {
  for (const invalid of [{ ...row, total: -1 }, { ...row, matching_days: 15 }, { ...row, matching_days: 0 }, { ...row, extra_250: 10 }, { ...row, start_date: 'invalid' }]) {
    expect(() => toForecastResult(invalid, parseForecastCriteria(input))).toThrow();
  }
});
