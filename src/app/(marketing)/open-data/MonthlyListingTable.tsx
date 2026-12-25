'use client';

import { useState } from 'react';
import DownloadLink from '@/components/DownloadLink';
import styles from './MonthlyListingTable.module.css';

type MonthlyRow = {
  month: string;
  count: number;
  note?: string;
  url: string;
  filename: string;
};

const INITIAL_MONTHS = 6;
const ARCHIVE_ID = 'monthly-listing-data-archive';

function ListingRow({ row }: { row: MonthlyRow }) {
  return (
    <tr>
      <td style={{ fontWeight: 500 }}>
        {row.month}
        {row.note && <span style={{ fontSize: '12px', color: '#999', marginLeft: '8px' }}>*{row.note}</span>}
      </td>
      <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{row.count.toLocaleString('en-US')}</td>
      <td style={{ textAlign: 'right' }}>
        <DownloadLink href={row.url} filename={row.filename} />
      </td>
    </tr>
  );
}

export default function MonthlyListingTable({ rows }: { rows: MonthlyRow[] }) {
  const [expanded, setExpanded] = useState(false);
  const recent = rows.slice(0, INITIAL_MONTHS);
  const archive = rows.slice(INITIAL_MONTHS);

  return (
    <>
      <div className="table-wrapper">
        <table className="data-table" style={{ fontSize: '14px' }} aria-label="Monthly listing data">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col" style={{ textAlign: 'right' }}>Listings</th>
              <th scope="col" style={{ textAlign: 'right' }}>CSV</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((row) => <ListingRow key={row.url} row={row} />)}
          </tbody>
          {archive.length > 0 && (
            <tbody id={ARCHIVE_ID} hidden={!expanded} className={styles.archive}>
              {archive.map((row) => <ListingRow key={row.url} row={row} />)}
            </tbody>
          )}
        </table>
      </div>
      {archive.length > 0 && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={expanded}
          aria-controls={ARCHIVE_ID}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Show more'}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className={expanded ? styles.up : undefined}>
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </>
  );
}
