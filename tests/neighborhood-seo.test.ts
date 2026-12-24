import { expect, test } from 'bun:test';
import { neighborhoodSearchCopy, rentAnswer, snapshotDateLabel } from '../src/lib/neighborhood-seo';
test('search copy meets renter intent without claiming availability or unknown numbers', () => {
  const copy = neighborhoodSearchCopy('Upper East Side', 'Manhattan');
  expect(copy.title).toContain('Upper East Side Apartments for Rent');
  expect(copy.description).toContain('asking rents by bedroom size');
  expect(neighborhoodSearchCopy('Hoboken', 'New Jersey').description).toContain('Hoboken, NJ');
});
test('answer includes real recorded counts and omits tiny samples and unsupported prices', () => {
  const answer = rentAnswer('Upper East Side', [
    { bedroom_count: 0, median_rent: 2400, listing_count: 9 },
    { bedroom_count: 1, median_rent: 4300, listing_count: 45 },
    { bedroom_count: 2, median_rent: 0, listing_count: 20 },
  ]);
  expect(answer).toContain('one-bedrooms had a median asking rent of $4,300');
  expect(answer).toContain('45 recorded listings');
  expect(answer).not.toContain('studios');
  expect(answer).not.toContain('two-bedrooms');
  expect(answer).toContain('not signed leases');
  expect(rentAnswer('X', [])).toBeNull();
});
test('snapshot display uses New York calendar dates', () => {
  expect(snapshotDateLabel('2026-12-25T02:30:00Z')).toBe('Dec 24, 2026');
});

import { getAppStoreUrl, APP_STORE_URL } from '../src/lib/app-store-links';
test('normal App Store destination remains for every new placement pending verified campaign links', () => {
  expect(getAppStoreUrl('move_date_planner')).toBe(APP_STORE_URL);
  expect(getAppStoreUrl('neighborhood_stats')).toBe(APP_STORE_URL);
  expect(getAppStoreUrl('neighborhood_quiz')).toBe(APP_STORE_URL);
  expect(getAppStoreUrl('forecaster')).toBe(APP_STORE_URL);
});
