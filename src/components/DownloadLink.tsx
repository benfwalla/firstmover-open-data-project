'use client';

import { DownloadSimple } from '@phosphor-icons/react';
import { triggerBlobDownload } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';

export default function DownloadLink({ href, filename }: { href: string; filename: string }) {
  return (
    <a
      href={href}
      aria-label={`Download ${filename}`}
      onClick={(e) => {
        e.preventDefault();
        fetch(href)
          .then(r => {
            if (!r.ok) throw new Error(`Failed to fetch ${filename}`);
            return r.blob();
          })
          .then(blob => {
            triggerBlobDownload(blob, filename);
            if (filename === 'nyc-rental-buildings.csv' && process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) {
              trackEvent('buildings_csv_download');
            }
          })
          .catch(err => {
            console.error('Download failed:', err);
            alert('Download failed. Please try again.');
          });
      }}
    >
      <DownloadSimple size={20} weight="bold" color="#000" />
    </a>
  );
}
