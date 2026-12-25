import { expect, test } from 'bun:test';
import { registrationArchive, registrationVintages, stockChanges, sumCounties } from '../src/lib/rent-stabilization-history';

test('archive chart retains all verified editions, source distinctions and missing years', () => {
  const { editions, totalEntries, unavailableYears } = registrationArchive;
  expect(editions.length).toBe(20);
  expect(editions.reduce((sum, edition) => sum + edition.records, 0)).toBe(totalEntries);
  expect(totalEntries).toBe(894464);
  expect(editions.filter((edition) => edition.year >= 2009).map((edition) => edition.year)).toEqual(Array.from({ length: 17 }, (_, i) => 2009 + i));
  expect(unavailableYears).toEqual([2003, 2004, 2006, 2008]);
  expect(editions.filter((edition) => edition.partial).map((edition) => edition.year)).toEqual([2007]);
  expect(editions.filter((edition) => edition.kind === 'hcr').map((edition) => edition.year)).toEqual([2019, 2021]);
  expect(editions.every((edition) => edition.source.startsWith('https://') || edition.source.startsWith('http://'))).toBe(true);
});

test('HCR same-year report totals are sums of five NYC counties', () => {
  expect(registrationVintages.map((entry) => [sumCounties(entry.earlier.counties), sumCounties(entry.later.counties)])).toEqual([
    [856101, 933887], [866572, 972671], [888188, 983422],
  ]);
});

test('RGB net unit changes are computed from report additions and subtractions', () => {
  expect(stockChanges.map((row) => row.additions - row.subtractions)).toEqual([-2444, -2353, 1015, -2590, -4170, 14898, 21281]);
});
