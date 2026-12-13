import type { Metadata } from 'next';
import Link from 'next/link';
import { NotificationForecaster } from '@/components/landing/NotificationForecaster';

const pageUrl = '/tools/notification-forecast';
const title = 'NYC Apartment Listing Forecaster | FirstMover';
const description = 'See how often NYC rentals matching your budget and neighborhoods appeared in the last 14 days. A free apartment search tool from FirstMover.';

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
          Pick the neighborhoods, rent range, and apartment size you want. See how many matching
          rentals FirstMover found on days with matches in the last 14 days, on average.
        </p>
      </header>

      <NotificationForecaster showAppStoreLink />

      <section aria-labelledby="forecast-methodology" style={{ marginTop: '40px' }}>
        <h2 className="section-title" id="forecast-methodology">How the estimate works</h2>
        <p className="tool-description">
          We filter the rental listings FirstMover collected in the last 14 days by your choices.
          We group matches by day and average the counts across days with at least one match. A
          result of two means two matches on a day when something came up, not two every day.
        </p>
        <p className="tool-description" style={{ marginTop: '12px' }}>
          No recent matches means we didn&apos;t capture any listings meeting those filters during
          that window. Try adding a nearby neighborhood or widening your rent range. This is a
          look at recent asking rents and listing activity, not a guarantee about what&apos;s
          available now or what will be listed next.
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
