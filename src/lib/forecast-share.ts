import neighborhoodData from '../data/forecaster-neighborhoods.json';
import { MAX_PRICE } from './forecast';
import { forecastPriceDefaults } from './forecast-presentation';

export type SharedForecast = {
  ids: number[];
  minPrice: number;
  maxPrice: number;
  bedrooms: number[];
  minBathroom: number;
};
export type ForecastLinkSource = 'share' | 'compare' | 'neighborhood';
const ids = new Set(neighborhoodData.map(n => n.id).filter(id => id !== 1));
const baths = new Set([0, 1, 1.5, 2, 3]);
const keys = ['fm', 'n', 'min', 'max', 'b', 'bath', 'via'];
const int = (v: string | null): number | null => v && /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : null;
function list(v: string | null): number[] | null {
  if (v === '') return [];
  if (!v || v.length > 1500) return null;
  const items = v.split(',').map(int);
  return items.every(x => x !== null) ? [...new Set(items as number[])] : null;
}

// Sharing is opt-in. The fragment contains only criteria chosen in the public
// form and a generic source. It is not sent in the HTTP request or GA event.
export function forecastSharePath(criteria: SharedForecast, via: ForecastLinkSource): string {
  const params = new URLSearchParams({
    fm: '1', n: criteria.ids.join(','), min: String(criteria.minPrice), max: String(criteria.maxPrice),
    b: criteria.bedrooms.join(','), bath: String(criteria.minBathroom), via,
  });
  return '/tools/notification-forecast#' + params.toString();
}

// Keep the first handoff experiment scoped to two high-impression pages.
// Other filters stay at the standalone tool's existing defaults.
export function neighborhoodForecastPath(slug: string): string {
  const names: Record<string, string> = {
    'west-village': 'West Village',
    'upper-east-side': 'Upper East Side',
  };
  const name = names[slug];
  const neighborhood = neighborhoodData.find(n => n.name === name && ids.has(n.id));
  if (!neighborhood) return '/tools/notification-forecast';
  const { minPrice, maxPrice } = forecastPriceDefaults(false);
  return forecastSharePath({
    ids: [neighborhood.id], minPrice: Number(minPrice), maxPrice: Number(maxPrice),
    bedrooms: [], minBathroom: 0,
  }, 'neighborhood');
}

export function parseForecastShare(hash: string): (SharedForecast & { via: ForecastLinkSource }) | null {
  if (!hash.startsWith('#') || hash.length > 2500) return null;
  const params = new URLSearchParams(hash.slice(1));
  if (keys.some(k => params.getAll(k).length !== 1) || [...params.keys()].some(k => !keys.includes(k))) return null;
  const neighborhoods = list(params.get('n'));
  const minPrice = int(params.get('min'));
  const maxPrice = int(params.get('max'));
  const bedrooms = list(params.get('b'));
  const bathroom = params.get('bath');
  const minBathroom = bathroom !== null && ['0','1','1.5','2','3'].includes(bathroom) ? Number(bathroom) : NaN;
  const via = params.get('via');
  if (params.get('fm') !== '1' || (via !== 'share' && via !== 'compare' && via !== 'neighborhood') ||
    !neighborhoods?.length || neighborhoods.length > 300 || neighborhoods.some(n => !ids.has(n)) ||
    minPrice === null || maxPrice === null || maxPrice < minPrice || maxPrice > MAX_PRICE ||
    bedrooms === null || bedrooms.some(b => b < 0 || b > 4) || !baths.has(minBathroom)) return null;
  return { ids: neighborhoods, minPrice, maxPrice, bedrooms, minBathroom, via };
}
