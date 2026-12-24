import { expect, test } from 'bun:test';
import { formatCalendarDayAverage, forecastPriceDefaults } from '../src/lib/forecast-presentation';

test('homepage shows the average over all completed days, not just days with matches', () => {
  expect(formatCalendarDayAverage(64, 14)).toBe('4.6');
  expect(formatCalendarDayAverage(30, 14)).toBe('2.1');
  expect(formatCalendarDayAverage(14, 14)).toBe('1');
  expect(formatCalendarDayAverage(45, 14)).toBe('3.2');
  expect(formatCalendarDayAverage(0, 14)).toBe('0');
  expect(formatCalendarDayAverage(1, 14)).toBe('0.1');
  expect(formatCalendarDayAverage(1, 30)).toBe('<0.1');
  expect(formatCalendarDayAverage(14000, 14)).toBe('1,000');
});

test('homepage and standalone keep separate rent defaults', () => {
  expect(forecastPriceDefaults(true)).toEqual({ minPrice: '2900', maxPrice: '4400' });
  expect(forecastPriceDefaults(false)).toEqual({ minPrice: '2500', maxPrice: '5000' });
});
