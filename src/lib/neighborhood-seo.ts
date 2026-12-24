import { formatPrice } from './utils';

type RentSample = {
  bedroom_count: number;
  median_rent: number;
  listing_count: number;
};

export function neighborhoodSearchCopy(name: string, borough: string) {
  const location = borough === 'New Jersey' ? 'NJ' : 'NYC';
  return {
    title: `${name} Apartments for Rent: Rent Prices & Data | FirstMover`,
    description: `Looking for apartments in ${name}, ${location}? Compare asking rents by bedroom size, recent rental listings, subway access and commute estimates in one place.`,
  };
}

export function rentAnswer(name: string, bedroomRents: RentSample[]): string | null {
  // An isolated listing is not a useful benchmark. Use enough observations
  // for a defensible descriptive median, and keep the capture window explicit.
  const samples = [0, 1, 2].flatMap(beds => {
    const row = bedroomRents.find(r => r.bedroom_count === beds);
    if (!row || !Number.isFinite(row.median_rent) || row.median_rent <= 0 ||
        !Number.isInteger(row.listing_count) || row.listing_count < 10) return [];
    const label = beds === 0 ? 'studios' : beds === 1 ? 'one-bedrooms' : 'two-bedrooms';
    return [`${label} had a median asking rent of ${formatPrice(row.median_rent)} (from ${row.listing_count.toLocaleString('en-US')} recorded listings)`];
  });
  return samples.length ? `In ${name}, over the 30 days covered by this snapshot, ${samples.join('; ')}. These are asking rents, not signed leases or a guarantee of current availability.` : null;
}

export function snapshotDateLabel(snapshotAt: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York',
    month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(snapshotAt));
}
