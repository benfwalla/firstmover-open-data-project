'use client';

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Check, MagnifyingGlass, ShareNetwork, X } from '@phosphor-icons/react';
import neighborhoodData from '@/data/forecaster-neighborhoods.json';
import { TrackedAppStoreLink } from '@/components/landing/TrackedAppStoreLink';
import { trackEvent, trackEventWhenReady } from '@/lib/analytics';
import type { ForecastCriteria, ForecastResult } from '@/lib/forecast';
import { formatCalendarDayAverage, forecastPriceDefaults } from '@/lib/forecast-presentation';
import { forecastSharePath, parseForecastShare, type SharedForecast, type ForecastLinkSource } from '@/lib/forecast-share';

type Neighborhood = {
  id: number;
  name: string;
  group: string | null;
  parent_id: number;
};

const neighborhoods = neighborhoodData as Neighborhood[];
const DEFAULT_NAMES = ['Tribeca', 'Kips Bay', 'Gramercy Park'];
const HOME_DEFAULT_NAMES = ['Kips Bay', 'Gramercy Park', 'Murray Hill', 'East Village', 'Lower East Side'];
const DEFAULT_IDS = neighborhoods
  .filter(({ name }) => DEFAULT_NAMES.includes(name))
  .map(({ id }) => id);
const HOME_DEFAULT_IDS = neighborhoods
  .filter(({ name }) => HOME_DEFAULT_NAMES.includes(name))
  .map(({ id }) => id);
const BEDROOM_OPTIONS = [0, 1, 2, 3, 4] as const;
const BATHROOM_OPTIONS = [0, 1, 1.5, 2, 3] as const;

const neighborhoodById = new Map(neighborhoods.map((item) => [item.id, item]));
const childrenByParent = new Map<number, Neighborhood[]>();

for (const neighborhood of neighborhoods) {
  const siblings = childrenByParent.get(neighborhood.parent_id) || [];
  siblings.push(neighborhood);
  childrenByParent.set(neighborhood.parent_id, siblings);
}

function expandNeighborhood(id: number, visited = new Set<number>()): Neighborhood[] {
  if (visited.has(id)) return [];
  visited.add(id);

  const neighborhood = neighborhoodById.get(id);
  if (!neighborhood) return [];

  return [
    neighborhood,
    ...(childrenByParent.get(id) || []).flatMap((child) =>
      expandNeighborhood(child.id, visited),
    ),
  ];
}

function bedroomLabel(value: number) {
  if (value === 0) return 'Studio';
  if (value === 4) return '4+';
  return String(value);
}

function bathroomLabel(value: number) {
  if (value === 0) return 'Any';
  return `${value}+`;
}

export function NotificationForecaster({ showAppStoreLink = false, compact = false }: { showAppStoreLink?: boolean; compact?: boolean } = {}) {
  const defaultIds = compact ? HOME_DEFAULT_IDS : DEFAULT_IDS;
  const { minPrice: defaultMinPrice, maxPrice: defaultMaxPrice } = forecastPriceDefaults(compact);
  const [selectedIds, setSelectedIds] = useState<number[]>(defaultIds);
  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState(defaultMinPrice);
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice);
  const [selectedBedrooms, setSelectedBedrooms] = useState<number[]>(compact ? [0, 1] : []);
  const [minBathroom, setMinBathroom] = useState(0);
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [lastCriteria, setLastCriteria] = useState<ForecastCriteria | null>(null);
  const [comparisonId, setComparisonId] = useState('');
  const [comparedName, setComparedName] = useState('');
  const [comparisonError, setComparisonError] = useState('');
  const [comparing, setComparing] = useState(false);
  const [hasForecast, setHasForecast] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareLabel, setShareLabel] = useState('Share search');
  const restored = useRef(false);
  const [entrySource, setEntrySource] = useState<ForecastLinkSource | 'direct'>('direct');

  useEffect(() => {
    if (compact || restored.current) return;
    restored.current = true;
    const shared = parseForecastShare(window.location.hash);
    if (!shared) return;
    setEntrySource(shared.via);
    setSelectedIds(shared.ids);
    setMinPrice(String(shared.minPrice));
    setMaxPrice(String(shared.maxPrice));
    setSelectedBedrooms(shared.bedrooms);
    setMinBathroom(shared.minBathroom);
    try {
      trackEventWhenReady('forecast_prefill_opened', { share_entry: shared.via });
      if (shared.via === 'neighborhood') trackEventWhenReady('forecast_neighborhood_opened');
    } catch {}
    // Do not run a forecast automatically: a recipient decides whether to
    // query the market. The public share does not serialize cached results.
  }, [compact]);

  const shareCriteria: SharedForecast = {
    ids: selectedIds, minPrice: Number(minPrice), maxPrice: Number(maxPrice),
    bedrooms: selectedBedrooms, minBathroom,
  };

  const shareForecast = async () => {
    if (!hasForecast || !result) return;
    const url = new URL(forecastSharePath(shareCriteria, 'share'), window.location.origin).toString();
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: 'NYC apartment search', url });
          setShareLabel('Share search');
          try { trackEvent('forecast_share_completed', { method: 'native' }); } catch {}
          return;
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') return;
          // If native sharing is unavailable for this URL, try the clipboard.
        }
      }
      await navigator.clipboard.writeText(url);
      setShareLabel('Link copied');
      try { trackEvent('forecast_share_completed', { method: 'copy' }); } catch {}
    } catch {
      setShareLabel('Copy failed — retry');
    }
  };


  const selectedNeighborhoods = useMemo(
    () => selectedIds.flatMap((id) => neighborhoodById.get(id) || []),
    [selectedIds],
  );

  const suggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [];

    return neighborhoods
      .filter(
        ({ id, name }) =>
          id !== 1 &&
          !selectedIds.includes(id) &&
          name.toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(normalizedQuery);
        const bStarts = b.name.toLowerCase().startsWith(normalizedQuery);
        if (aStarts !== bStarts) return aStarts ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 8);
  }, [query, selectedIds]);

  const reset = () => {
    setSelectedIds(defaultIds);
    setQuery('');
    setMinPrice(defaultMinPrice);
    setMaxPrice(defaultMaxPrice);
    setSelectedBedrooms(compact ? [0, 1] : []);
    setMinBathroom(0);
    setResult(null);
    setLastCriteria(null);
    setComparisonId('');
    setComparedName('');
    setComparisonError('');
    setHasForecast(false);
    setError('');
  };

  const selectNeighborhood = (neighborhood: Neighborhood) => {
    setSelectedIds((current) => [...current, neighborhood.id]);
    setQuery('');
    setHasForecast(false);
    setError('');
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && suggestions[0]) {
      event.preventDefault();
      selectNeighborhood(suggestions[0]);
    }
  };

  const toggleBedroom = (value: number) => {
    setSelectedBedrooms((current) =>
      current.includes(value)
        ? current.filter((bedroom) => bedroom !== value)
        : [...current, value],
    );
    setHasForecast(false);
  };

  const submitForecast = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setHasForecast(false);
    setShareLabel('Share search');

    const parsedMinPrice = Number(minPrice);
    const parsedMaxPrice = Number(maxPrice);
    if (!selectedIds.length) {
      setError('Choose at least one neighborhood.');
      return;
    }
    if (
      !Number.isInteger(parsedMinPrice) ||
      !Number.isInteger(parsedMaxPrice) ||
      parsedMinPrice < 0 ||
      parsedMaxPrice < parsedMinPrice
    ) {
      setError('Enter a maximum price that is at least your minimum price.');
      return;
    }

    const expandedNeighborhoods = [
      ...new Map(
        selectedIds
          .flatMap((id) => expandNeighborhood(id))
          .map((item) => [item.id, item]),
      ).values(),
    ].map(({ name }) => name);

    const bedroomValues = selectedBedrooms.length
      ? [
          ...new Set(
            selectedBedrooms.flatMap((value) =>
              value === 4 ? [4, 5, 6, 7, 8, 9, 10] : [value],
            ),
          ),
        ]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    const criteria: ForecastCriteria = {
      neighborhoods: expandedNeighborhoods,
      minPrice: parsedMinPrice,
      maxPrice: parsedMaxPrice,
      bedrooms: bedroomValues,
      minBathroom,
    };

    setLoading(true);
    setComparisonId('');
    setComparedName('');
    setComparisonError('');
    try {
      const response = await fetch('/api/notification-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(criteria),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'The forecast could not be loaded.');

      setResult(payload);
      setLastCriteria(criteria);
      setHasForecast(true);
      try {
        trackEvent('forecast_result_viewed', { tool: 'notification_forecaster', entry_source: entrySource });
        if (entrySource === 'neighborhood') trackEvent('forecast_neighborhood_result_viewed');
      } catch {
        // Analytics should never interfere with showing the result.
      }
    } catch (forecastError) {
      setError(
        forecastError instanceof Error
          ? forecastError.message
          : 'The forecast could not be loaded.',
      );
    } finally {
      setLoading(false);
    }
  };

  const compareNeighborhood = async () => {
    if (!lastCriteria || !comparisonId || comparing || loading) return;
    const neighborhood = neighborhoodById.get(Number(comparisonId));
    if (!neighborhood) return;
    setComparing(true);
    setComparisonError('');
    try {
      const response = await fetch('/api/notification-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lastCriteria,
          comparisonNeighborhoods: [...new Set(expandNeighborhood(neighborhood.id).map(({ name }) => name))],
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'The comparison could not be loaded.');
      setResult(payload);
      setComparedName(neighborhood.name);
      try {
        trackEvent('forecast_comparison_viewed', { tool: 'notification_forecaster' });
      } catch {
        // Analytics should never interfere with showing the result.
      }
    } catch (comparisonFailure) {
      setComparisonError(comparisonFailure instanceof Error ? comparisonFailure.message : 'The comparison could not be loaded.');
    } finally {
      setComparing(false);
    }
  };

  const compareOptions = useMemo(() => {
    const selected = new Set(lastCriteria?.neighborhoods ?? []);
    return neighborhoods.filter(({ id, name }) => id !== 1 && !selected.has(name))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [lastCriteria]);

  const priceLabel = (price: number) => '$' + price.toLocaleString('en-US');
  const dateLabel = (date: string) => new Date(date + 'T00:00:00Z')
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const matchLabel = (count: number) => count === 1 ? 'listing' : 'listings';

  return (
    <div className={`forecaster-card${compact ? " forecaster-card-compact" : ""}`}>
      <div className="forecaster-card-header">
        <h3>Notification forecaster</h3>
        <button className="forecaster-reset" type="button" disabled={loading || comparing} onClick={reset}>
          Reset
        </button>
      </div>

      <form onSubmit={submitForecast} className="forecaster-form">
        <fieldset className="forecaster-form-fields" disabled={loading || comparing}>
        <div className="forecaster-field forecaster-neighborhood-field">
          <label htmlFor="forecaster-neighborhood">Where are you looking?</label>
          <div className="forecaster-search-wrap">
            <MagnifyingGlass size={18} aria-hidden="true" />
            <input
              id="forecaster-neighborhood"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search neighborhoods"
              autoComplete="off"
              aria-autocomplete="list"
              aria-controls="forecaster-suggestions"
            />
          </div>

          {suggestions.length > 0 && (
            <div id="forecaster-suggestions" className="forecaster-suggestions" role="listbox">
              {suggestions.map((neighborhood) => (
                <button
                  type="button"
                  role="option"
                  aria-selected="false"
                  key={neighborhood.id}
                  onClick={() => selectNeighborhood(neighborhood)}
                >
                  <span>{neighborhood.name}</span>
                  {neighborhood.group && <small>{neighborhood.group}</small>}
                </button>
              ))}
            </div>
          )}

          <div className="forecaster-chips" aria-label="Selected neighborhoods">
            {selectedNeighborhoods.map((neighborhood) => (
              <span className="forecaster-chip" key={neighborhood.id}>
                {neighborhood.name}
                <button
                  type="button"
                  aria-label={`Remove ${neighborhood.name}`}
                  onClick={() => {
                    setSelectedIds((current) =>
                      current.filter((id) => id !== neighborhood.id),
                    );
                    setHasForecast(false);
                  }}
                >
                  <X size={13} weight="bold" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="forecaster-price-row">
          <div className="forecaster-field">
            <label htmlFor="forecaster-min-price">Minimum rent</label>
            <div className="forecaster-money-input">
              <span>$</span>
              <input
                id="forecaster-min-price"
                inputMode="numeric"
                min="0"
                step="50"
                type="number"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setHasForecast(false);
                }}
              />
            </div>
          </div>
          <div className="forecaster-field">
            <label htmlFor="forecaster-max-price">Maximum rent</label>
            <div className="forecaster-money-input">
              <span>$</span>
              <input
                id="forecaster-max-price"
                inputMode="numeric"
                min="0"
                step="50"
                type="number"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setHasForecast(false);
                }}
              />
            </div>
          </div>
        </div>

        <fieldset className="forecaster-fieldset">
          <legend>Bedrooms</legend>
          <div className="forecaster-options">
            <button
              type="button"
              className={selectedBedrooms.length === 0 ? 'selected' : ''}
              onClick={() => {
                setSelectedBedrooms([]);
                setHasForecast(false);
              }}
            >
              Any
            </button>
            {BEDROOM_OPTIONS.map((value) => (
              <button
                type="button"
                className={selectedBedrooms.includes(value) ? 'selected' : ''}
                key={value}
                onClick={() => toggleBedroom(value)}
              >
                {selectedBedrooms.includes(value) && <Check size={13} weight="bold" />}
                {bedroomLabel(value)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="forecaster-fieldset">
          <legend>Bathrooms</legend>
          <div className="forecaster-options">
            {BATHROOM_OPTIONS.map((value) => (
              <button
                type="button"
                className={minBathroom === value ? 'selected' : ''}
                key={value}
                onClick={() => {
                  setMinBathroom(value);
                  setHasForecast(false);
                }}
              >
                {bathroomLabel(value)}
              </button>
            ))}
          </div>
        </fieldset>

        {error && <p className="forecaster-error" role="alert">{error}</p>}

        <button className="forecaster-submit" type="submit" disabled={loading}>
          {loading ? 'Reading the market…' : 'See my forecast'}
        </button>
        </fieldset>
      </form>

      {compact ? (
        <div aria-live="polite">
          {hasForecast && result && (
            <div className="forecaster-compact-result">
              <div className="forecaster-compact-metric">
                <strong>{formatCalendarDayAverage(result.total, result.days)}</strong>
                <span>Avg. matching listings/day</span>
              </div>
              <p>Based on the last {result.days} days. NYC listings slow on weekends.</p>
            </div>
          )}
        </div>
      ) : (
        <div className={`forecaster-result ${hasForecast ? 'visible' : ''}`} aria-live="polite">
          {hasForecast && result && (
            <>
              <div className="forecaster-result-number">{result.total.toLocaleString('en-US')}</div>
              <div className="forecaster-result-copy">
                <strong>matching {matchLabel(result.total)} recorded</strong>
                <span>Across {result.matchingDays} of {result.days} days · {dateLabel(result.startDate)}–{dateLabel(result.endDate)}</span>
                {result.averageListingsPerDay !== null && (
                  <span>{result.averageListingsPerDay.toFixed(1)} on days with matches, on average</span>
                )}
                {result.total === 0 && <span>No recorded matches for these filters.</span>}
              </div>
            </>
          )}
        </div>
      )}

      {!compact && hasForecast && result && lastCriteria && (
        <section className="forecaster-tradeoffs" aria-label="Search tradeoffs">
          <h4>What if you change your search?</h4>
          <p className="forecaster-tradeoff-note">Same dates, bedrooms, bathrooms and minimum rent. Counts are recorded listings, not currently available apartments.</p>
          <div className="forecaster-tradeoff-table">
            <div className="forecaster-tradeoff-row">
              <span>Current max · {priceLabel(lastCriteria.maxPrice)}/mo</span>
              <strong>{result.total.toLocaleString('en-US')} {matchLabel(result.total)}</strong>
            </div>
            {result.budgetOptions.map(({ maxPrice: cap, total }) => (
              <div className="forecaster-tradeoff-row" key={cap}>
                <span>{priceLabel(cap)}/mo <small>+{priceLabel(cap - lastCriteria.maxPrice)}/mo</small></span>
                <strong>{total.toLocaleString('en-US')} {matchLabel(total)}
                  <small className="forecaster-match-delta">{total - result.total === 0 ? 'No extra matches' : `+${(total - result.total).toLocaleString('en-US')} more`}</small>
                </strong>
              </div>
            ))}
          </div>
          <div className="forecaster-compare">
            <label htmlFor="forecaster-compare-neighborhood">Or compare a different neighborhood at your budget</label>
            <div className="forecaster-compare-controls">
              <select
                id="forecaster-compare-neighborhood"
                value={comparisonId}
                onChange={(event) => { setComparisonId(event.target.value); setComparisonError(''); }}
                disabled={comparing || loading}
              >
                <option value="">Choose a neighborhood</option>
                {compareOptions.map(({ id, name, group }) => (
                  <option key={id} value={id}>{name}{group && group !== 'Borough' ? ` (${group})` : ''}</option>
                ))}
              </select>
              <button className="forecaster-compare-button" type="button" disabled={!comparisonId || comparing || loading} onClick={compareNeighborhood}>
                {comparing ? 'Comparing…' : 'Compare'}
              </button>
            </div>
            <div aria-live="polite">
              {comparisonError && <p className="forecaster-error" role="alert">{comparisonError}</p>}
              {comparedName && result.comparisonTotal !== null && (
                <div className="forecaster-tradeoff-row forecaster-comparison-result">
                  <span>{comparedName} only <small>Same {priceLabel(lastCriteria.maxPrice)}/mo max</small></span>
                  <strong>{result.comparisonTotal.toLocaleString('en-US')} {matchLabel(result.comparisonTotal)}
                    <small className="forecaster-match-delta">{result.comparisonTotal === result.total ? 'Same count' :
                      `${Math.abs(result.comparisonTotal - result.total).toLocaleString('en-US')} ${result.comparisonTotal > result.total ? 'more' : 'fewer'}`}</small>
                  </strong>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {compact ? (
        <div className="forecaster-compact-footer">
          {showAppStoreLink && hasForecast && result && (
            <TrackedAppStoreLink className="forecaster-compact-alerts" placement="forecaster" label="Get alerts" />
          )}
          <a className="forecaster-compact-compare" href={hasForecast && result ? forecastSharePath(shareCriteria, 'compare') : "/tools/notification-forecast"}>Compare searches <span aria-hidden="true">→</span></a>
        </div>
      ) : showAppStoreLink && hasForecast && result && (
        <div style={{ padding: '20px 24px' }}>
          <p style={{ marginBottom: '12px' }}>Want to know when the next match comes up?</p>
          <div className="forecaster-share-actions">
            <TrackedAppStoreLink className="cta-button" placement={entrySource === 'neighborhood' ? 'forecaster_neighborhood' : 'forecaster'} label="Get FirstMover alerts" />
            <button type="button" className="forecaster-share-button" onClick={shareForecast}>
              <ShareNetwork size={16} aria-hidden="true" /> <span aria-live="polite">{shareLabel}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
