import neighborhoodData from '../data/forecaster-neighborhoods.json';

export type ForecastCriteria = {
  neighborhoods: string[];
  minPrice: number;
  maxPrice: number;
  bedrooms: number[];
  minBathroom: number;
  comparisonNeighborhoods?: string[];
};

export type ForecastResult = {
  averageListingsPerDay: number | null;
  total: number;
  matchingDays: number;
  days: number;
  startDate: string;
  endDate: string;
  budgetOptions: { maxPrice: number; total: number }[];
  comparisonTotal: number | null;
};

const allowedNeighborhoods = new Set(neighborhoodData.map(({ name }) => name));
const allowedBathrooms = new Set([0, 1, 1.5, 2, 3]);
export const MAX_PRICE = 100_000;

function integerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function validNames(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 300 &&
    value.every((name) => typeof name === 'string' && allowedNeighborhoods.has(name));
}

export function parseForecastCriteria(value: unknown): ForecastCriteria {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Enter valid search criteria.');
  }
  const body = value as Record<string, unknown>;
  if (!validNames(body.neighborhoods)) throw new Error('Choose at least one valid neighborhood.');
  if (!integerInRange(body.minPrice, 0, MAX_PRICE) ||
      !integerInRange(body.maxPrice, 0, MAX_PRICE) || body.maxPrice < body.minPrice) {
    throw new Error('Enter a valid minimum and maximum price.');
  }
  if (!Array.isArray(body.bedrooms) || body.bedrooms.length === 0 || body.bedrooms.length > 11 ||
      !body.bedrooms.every((bed) => integerInRange(bed, 0, 10))) {
    throw new Error('Choose valid bedroom options.');
  }
  if (typeof body.minBathroom !== 'number' || !allowedBathrooms.has(body.minBathroom)) {
    throw new Error('Choose a valid bathroom option.');
  }
  if (body.comparisonNeighborhoods !== undefined && !validNames(body.comparisonNeighborhoods)) {
    throw new Error('Choose a valid comparison neighborhood.');
  }
  return {
    neighborhoods: [...new Set(body.neighborhoods)],
    minPrice: body.minPrice,
    maxPrice: body.maxPrice,
    bedrooms: [...new Set(body.bedrooms)] as number[],
    minBathroom: body.minBathroom,
    ...(body.comparisonNeighborhoods ? {
      comparisonNeighborhoods: [...new Set(body.comparisonNeighborhoods as string[])],
    } : {}),
  };
}

export function budgetCaps(maxPrice: number): number[] {
  return [250, 500].map((increment) => maxPrice + increment).filter((price) => price <= MAX_PRICE);
}

// The dates are the 14 completed New York calendar days, not 336 hours or a
// double-converted timestamp. All comparisons use the same SQL snapshot.
export const FORECAST_SQL = `
WITH dates AS (
  SELECT (NOW() AT TIME ZONE 'America/New_York')::date AS today
), bounds AS (
  SELECT today - 14 AS first_day, today AS end_day FROM dates
), matching AS (
  SELECT l.area_name, l.price, (l.created_at AT TIME ZONE 'America/New_York')::date AS day
  FROM public.listings l CROSS JOIN bounds b
  WHERE l.created_at >= (b.first_day::timestamp AT TIME ZONE 'America/New_York')
    AND l.created_at < (b.end_day::timestamp AT TIME ZONE 'America/New_York')
    AND l.area_name = ANY($1::text[] || $6::text[])
    AND l.price > 0 AND l.price >= $2::integer
    AND l.price <= GREATEST($3::integer, $7::integer, $8::integer)
    AND l.bedroom_count = ANY($4::integer[])
    AND (l.full_bathroom_count + l.half_bathroom_count * 0.5) >= $5::real
), counts AS (
  SELECT
    count(*) FILTER (WHERE area_name = ANY($1::text[]) AND price <= $3::integer)::integer AS total,
    count(DISTINCT day) FILTER (WHERE area_name = ANY($1::text[]) AND price <= $3::integer)::integer AS matching_days,
    count(*) FILTER (WHERE area_name = ANY($1::text[]) AND price <= $7::integer)::integer AS extra_250,
    count(*) FILTER (WHERE area_name = ANY($1::text[]) AND price <= $8::integer)::integer AS extra_500,
    count(*) FILTER (WHERE area_name = ANY($6::text[]) AND price <= $3::integer)::integer AS comparison_total
  FROM matching
)
SELECT counts.*, to_char(first_day, 'YYYY-MM-DD') AS start_date,
       to_char(end_day - 1, 'YYYY-MM-DD') AS end_date
FROM counts CROSS JOIN bounds
`;

export function forecastParameters(criteria: ForecastCriteria) {
  const { neighborhoods, minPrice, maxPrice, bedrooms, minBathroom, comparisonNeighborhoods } = criteria;
  return [neighborhoods, minPrice, maxPrice, bedrooms, minBathroom, comparisonNeighborhoods ?? [],
    Math.min(MAX_PRICE, maxPrice + 250), Math.min(MAX_PRICE, maxPrice + 500)];
}

type ForecastRow = {
  total: number; matching_days: number; extra_250: number; extra_500: number;
  comparison_total: number; start_date: string; end_date: string;
};

export function toForecastResult(row: ForecastRow, criteria: ForecastCriteria): ForecastResult {
  const { total, matching_days: matchingDays, extra_250, extra_500, comparison_total,
    start_date: startDate, end_date: endDate } = row;
  if (![total, matchingDays, extra_250, extra_500, comparison_total].every(
    (count) => Number.isSafeInteger(count) && count >= 0) ||
    matchingDays > 14 || matchingDays > total || (total > 0 && matchingDays === 0) ||
    extra_250 < total || extra_500 < extra_250 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    throw new Error('Invalid forecast statistics');
  }
  return {
    averageListingsPerDay: matchingDays ? total / matchingDays : null,
    total, matchingDays, days: 14, startDate, endDate,
    budgetOptions: budgetCaps(criteria.maxPrice).map((maxPrice, index) => ({
      maxPrice, total: index === 0 ? extra_250 : extra_500,
    })),
    comparisonTotal: criteria.comparisonNeighborhoods?.length ? comparison_total : null,
  };
}
