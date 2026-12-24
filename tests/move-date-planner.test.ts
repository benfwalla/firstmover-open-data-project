import { expect, test } from 'bun:test';
import { buildSearchCalendar, createSearchPlan, datePlusDays, formatDateOnly, newYorkToday, parseDateOnly } from '../src/lib/move-date-planner';

test('standard move-in plan gives four-week preparation and 24-day search lead', () => {
  expect(createSearchPlan('2027-02-01', '2026-12-24')).toEqual({
    moveDate: '2027-02-01', today: '2026-12-24', prepDate: '2027-01-04', watchDate: '2027-01-08',
  });
});
test('uses New York dates at UTC midnight and handles DST and leap years', () => {
  expect(newYorkToday(new Date('2026-12-24T01:00:00Z'))).toBe('2026-12-23');
  expect(newYorkToday(new Date('2026-12-24T05:00:00Z'))).toBe('2026-12-24');
  expect(newYorkToday(new Date('2027-07-01T04:00:00Z'))).toBe('2027-07-01');
  expect(createSearchPlan('2027-03-14', '2027-02-01').prepDate).toBe('2027-02-14');
  expect(createSearchPlan('2027-03-14', '2027-02-01').watchDate).toBe('2027-02-18');
  expect(createSearchPlan('2028-03-01', '2028-01-01').prepDate).toBe('2028-02-02');
  expect(createSearchPlan('2028-03-01', '2028-01-01').watchDate).toBe('2028-02-06');
  expect(datePlusDays('2028-02-29', 1)).toBe('2028-03-01');
  expect(formatDateOnly('2027-02-01')).toContain('Feb 1, 2027');
});
test('past suggested dates are clamped to today, not shown as missed deadlines', () => {
  const plan = createSearchPlan('2027-01-15', '2026-12-24');
  expect(plan.prepDate).toBe('2026-12-24');
  expect(plan.watchDate).toBe('2026-12-24');
  expect(createSearchPlan('2027-01-20', '2026-12-24').watchDate).toBe('2026-12-27');
  expect(createSearchPlan('2026-12-24', '2026-12-24').moveDate).toBe('2026-12-24');
});
test('rejects invalid calendar dates and dates in the past', () => {
  for (const value of ['', '02/01/2027', '2027-02-29', '2027-02-30', '2027-13-01', '2026-12-23']) {
    expect(() => createSearchPlan(value, '2026-12-24')).toThrow();
  }
  expect(() => parseDateOnly('12345-01-01')).toThrow();
});
test('calendar is date-only with CRLF, stable IDs, correct exclusive end, and folding', () => {
  const plan = createSearchPlan('2027-02-01', '2026-12-24');
  const cal = buildSearchCalendar(plan, 'test-id', new Date('2026-12-24T18:00:00Z'));
  expect(cal).toContain('DTSTART;VALUE=DATE:20270104\r\nDTEND;VALUE=DATE:20270105');
  expect(cal).toContain('DTSTART;VALUE=DATE:20270108\r\nDTEND;VALUE=DATE:20270109');
  expect(cal).toContain('DTSTAMP:20261224T180000Z');
  expect(cal).toContain('UID:test-id-prep@firstmovernyc.com');
  expect(cal).toContain('UID:test-id-watch@firstmovernyc.com');
  expect(cal.match(/BEGIN:VEVENT/g)?.length).toBe(2);
  expect(cal.split('\r\n').every(line => new TextEncoder().encode(line).length <= 75)).toBe(true);
  expect(cal.replace(/\r\n/g, '')).not.toContain('\n');
  expect(cal.endsWith('END:VCALENDAR\r\n')).toBe(true);
});
test('near-date calendar combines two tasks into one event and does not backdate', () => {
  const plan = createSearchPlan('2026-12-25', '2026-12-24');
  const cal = buildSearchCalendar(plan, 'test-id');
  expect(cal.match(/BEGIN:VEVENT/g)?.length).toBe(1);
  expect(cal).toContain('DTSTART;VALUE=DATE:20261224\r\nDTEND;VALUE=DATE:20261225');
});
