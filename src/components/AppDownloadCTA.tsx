'use client';

import Link from 'next/link';
import { recordAppStoreClick } from '@/components/landing/TrackedAppStoreLink';
import { getAppStoreUrl } from '@/lib/app-store-links';
const BADGE_URL = 'https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us';

export function AppDownloadCTA({ neighborhood, showBlogLinks = false }: { neighborhood?: string; showBlogLinks?: boolean }) {
  const title = neighborhood
    ? `Get alerts for ${neighborhood}`
    : 'Stop refreshing StreetEasy';
  const body = neighborhood
    ? `New listings in ${neighborhood}, sent to your phone the moment they appear.`
    : showBlogLinks
      ? 'Get instant alerts for new NYC rentals.'
      : 'Get push notifications the moment new NYC apartments hit the market.';

  return (
    <div
      style={{
        border: '1px solid #e5e1dc',
        borderRadius: '12px',
        padding: showBlogLinks ? '24px' : '32px',
        marginTop: '32px',
        marginBottom: '16px',
        textAlign: 'center',
        background: 'var(--light-gray)',
      }}
    >
      <h3
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '22px',
          fontWeight: 600,
          margin: '0 0 8px 0',
          color: 'var(--text)',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '15px',
          color: '#666',
          margin: '0 0 20px 0',
          lineHeight: 1.5,
        }}
      >
        {body}
      </p>
      <a href={getAppStoreUrl(neighborhood ? 'neighborhood_footer' : 'blog_footer')} target="_blank" rel="noopener noreferrer" onClick={() => recordAppStoreClick(neighborhood ? 'neighborhood_footer' : 'blog_footer')}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BADGE_URL}
          alt="Download on the App Store"
          style={{ height: '44px' }}
        />
      </a>
      {showBlogLinks && (
        <nav
          aria-label="More FirstMover content"
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0 20px', marginTop: '12px', fontSize: '14px' }}
        >
          <Link href="/newsletter" style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', textDecoration: 'underline' }}>
            Subscribe to monthly updates
          </Link>
          <Link href="/blog" style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', textDecoration: 'underline' }}>
            More posts
          </Link>
        </nav>
      )}
    </div>
  );
}
