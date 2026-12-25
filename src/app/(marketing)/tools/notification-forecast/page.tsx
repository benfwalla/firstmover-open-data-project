import type { Metadata } from 'next';
import Link from 'next/link';
import { NotificationForecaster } from '@/components/landing/NotificationForecaster';

const pageUrl = '/tools/notification-forecast';
const title = 'NYC Apartment Listing Forecaster | FirstMover';
const description = 'Compare NYC rental listing counts at your budget and in nearby neighborhoods over the last 14 completed days. A free apartment search tool from FirstMover.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: { title, description, url: pageUrl },
};

export default function NotificationForecastPage() {
  return (
    <div className="publication-section narrow">
      <header className="section-header">
        <h1 className="section-title font-40">How often do NYC apartments come up at my budget?</h1>
        <p className="section-subtitle">
          Pick your neighborhoods, rent range, and apartment size. See how many matching rentals
          FirstMover recorded over the last 14 completed New York calendar days, and compare budgets or neighborhoods.
        </p>
      </header>

      <NotificationForecaster showAppStoreLink />

      <section aria-labelledby="forecast-methodology" style={{ marginTop: '40px' }}>
        <h2 className="section-title" id="forecast-methodology">How the estimate works</h2>
        <p className="tool-description">
          We count rental listings FirstMover recorded during the last 14 completed calendar days in
          New York. The matching-day count includes days with no matches in the denominator. The
          smaller average shows how many listings appeared on days with at least one match.
        </p>
        <p className="tool-description" style={{ marginTop: '12px' }}>
          Budget comparisons change only your maximum rent. Neighborhood comparisons replace your
          chosen areas while keeping the other filters unchanged. Zero matches means we recorded
          none meeting those criteria in that window. These are recorded asking rents, not a
          census of the rental market or a guarantee of current availability.
        </p>
        <p style={{ marginTop: '18px' }}>
          <Link href="/open-data" style={{ textDecoration: 'underline' }}>Explore the underlying listing data</Link>
          {' · '}
          <Link href="/neighborhoods" style={{ textDecoration: 'underline' }}>Compare NYC neighborhoods</Link>
        </p>
      </section>
    </div>
  );
}
