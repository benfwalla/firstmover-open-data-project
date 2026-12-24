export function buildNeighborhoodOverallQuery(placeholders: string): string {
  return `
    SELECT
      NOW() AS snapshot_at,
      COUNT(*) AS total,
      ROUND(AVG(price)) AS avg_price,
      ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY price)) AS median_price
    FROM listings
    WHERE area_name IN (${placeholders})
      AND created_at >= NOW() - INTERVAL '30 days'
      AND price > 0
  `;
}

type OverallRow = {
  snapshot_at?: string | Date | null;
  total?: string | number | null;
  avg_price?: string | number | null;
  median_price?: string | number | null;
};

export function normalizeNeighborhoodOverall(row?: OverallRow) {
  const parsedTimestamp = row?.snapshot_at ? new Date(row.snapshot_at) : null;
  const numberOrZero = (value: string | number | null | undefined) => {
    const n = Number(value ?? 0);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  };
  return {
    total_listings: numberOrZero(row?.total),
    avg_price: numberOrZero(row?.avg_price),
    median_price: numberOrZero(row?.median_price),
    snapshot_at: parsedTimestamp && Number.isFinite(parsedTimestamp.getTime())
      ? parsedTimestamp.toISOString() : null,
  };
}
