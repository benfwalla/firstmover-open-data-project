'use client';

import { useState } from 'react';
import { REGISTRATIONS, REGISTRATION_ORIGIN_LABELS, registrationLinks } from './rent-stabilized-data';
import styles from './RentStabilizedTable.module.css';
import archiveStyles from './MonthlyListingTable.module.css';
import type { Registration } from './rent-stabilized-data';

const INITIAL_YEARS = 6;
const ARCHIVE_ID = 'rent-stabilized-registration-archive';

function SheetsIcon() {
  return (
    <svg aria-hidden="true" width="20" height="24" viewBox="0 0 20 24" fill="none">
      <path d="M3 0h9.5L20 7.5V21a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Z" fill="#0F9D58" />
      <path d="M12.5 0v7.5H20" fill="#87CEAC" />
      <path d="M4.5 10.5h11v8h-11zM4.5 14.5h11M10 10.5v8" stroke="white" strokeWidth="1.3" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />
    </svg>
  );
}

function RegistrationRow({ edition, latest = false }: { edition: Registration; latest?: boolean }) {
  const links = registrationLinks(edition);
  return (
    <tr className={latest ? styles.latest : undefined}>
      <td className={styles.year}>
        {edition.year}
        {latest && <span className={styles.badge}>Latest</span>}
        {edition.note && <span className={styles.note} title={edition.noteDetail}>{edition.note}</span>}
      </td>
      <td><a className={styles.action} href={links.sheet} target="_blank" rel="noopener noreferrer" aria-label={`Open ${edition.year} registrations in Google Sheets`} title="Open Google Sheets"><SheetsIcon /></a></td>
      <td><a className={styles.action} href={links.csv} aria-label={`Download ${edition.year} registrations CSV`} title="Download registrations as CSV"><DownloadIcon /></a></td>
      <td><a className={`${styles.action} ${styles.source}`} href={links.source} target="_blank" rel="noopener noreferrer" aria-label={`View ${edition.year} original ${REGISTRATION_ORIGIN_LABELS[edition.origin]} source`} title={edition.originDetail || REGISTRATION_ORIGIN_LABELS[edition.origin]}><span className={styles.sourceLabel}>Source</span><span className={styles.origin} aria-hidden="true">{edition.origin}</span></a></td>
    </tr>
  );
}

export default function RentStabilizedTable() {
  const [expanded, setExpanded] = useState(false);
  const recent = REGISTRATIONS.slice(0, INITIAL_YEARS);
  const archive = REGISTRATIONS.slice(INITIAL_YEARS);

  return (
    <>
      <div className="table-wrapper">
        <table className={`data-table ${styles.table}`} aria-label="Rent stabilized building registrations by year">
          <thead>
            <tr><th scope="col">Year</th><th scope="col">Sheets</th><th scope="col">CSV</th><th scope="col">Source</th></tr>
          </thead>
          <tbody>
            {recent.map((edition, index) => <RegistrationRow key={edition.year} edition={edition} latest={index === 0} />)}
          </tbody>
          {archive.length > 0 && (
            <tbody id={ARCHIVE_ID} hidden={!expanded} className={archiveStyles.archive}>
              {archive.map(edition => <RegistrationRow key={edition.year} edition={edition} />)}
            </tbody>
          )}
        </table>
      </div>
      {archive.length > 0 && (
        <button
          type="button"
          className={archiveStyles.toggle}
          aria-expanded={expanded}
          aria-controls={ARCHIVE_ID}
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? 'Show less' : 'Show more'}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className={expanded ? archiveStyles.up : undefined}>
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </>
  );
}
