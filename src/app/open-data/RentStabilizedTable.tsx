import { REGISTRATIONS, registrationLinks } from './rent-stabilized-data';
import styles from './RentStabilizedTable.module.css';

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

export default function RentStabilizedTable() {
  return (
    <div className="table-wrapper">
      <table className={`data-table ${styles.table}`} aria-label="Rent stabilized building registrations by year">
        <thead>
          <tr><th scope="col">Year</th><th scope="col">Sheets</th><th scope="col">CSV</th><th scope="col">Source</th></tr>
        </thead>
        <tbody>
          {REGISTRATIONS.map((edition, index) => {
            const links = registrationLinks(edition);
            return (
              <tr key={edition.year} className={index === 0 ? styles.latest : undefined}>
                <td className={styles.year}>
                  {edition.year}
                  {index === 0 && <span className={styles.badge}>Latest</span>}
                </td>
                <td><a className={styles.action} href={links.sheet} target="_blank" rel="noopener noreferrer" aria-label={`Open ${edition.year} registrations in Google Sheets`} title="Open Google Sheets"><SheetsIcon /></a></td>
                <td><a className={styles.action} href={links.csv} aria-label={`Download ${edition.year} registrations CSV`} title="Download all boroughs as CSV"><DownloadIcon /></a></td>
                <td><a className={`${styles.action} ${styles.source}`} href={links.source} target="_blank" rel="noopener noreferrer" aria-label={`View ${edition.year} original RGB source page`}>Source</a></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
