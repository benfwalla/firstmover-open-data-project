import { registrationArchive, registrationVintages, sumCounties, stockChanges, stockChangesSource } from '@/lib/rent-stabilization-history';
import styles from './RentStabilizationHistoryCharts.module.css';

const format = (number: number) => number.toLocaleString('en-US');
const signed = (number: number) => (number > 0 ? '+' : number < 0 ? '−' : '') + format(Math.abs(number));

export function RegistrationArchiveChart() {
  const maxRows = Math.max(...registrationArchive.editions.map((edition) => edition.records));
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.title}>Address entries in the recovered editions</figcaption>
      <div className={styles.legend}>
        <span><i className={styles.rgb} /> RGB PDFs</span>
        <span><i className={styles.hcr} /> HCR CSVs</span>
        <span><i className={styles.foil} /> FOIL workbooks</span>
        <span><i className={styles.partial} /> Partial edition</span>
      </div>
      <ul className={styles.archiveRows}>
        {registrationArchive.editions.map((edition) => (
          <li key={edition.year} className={styles.archiveRow}>
            <a className={styles.year} href={edition.source} title={edition.coverage} target="_blank" rel="noopener noreferrer">
              {edition.year}{edition.partial ? '*' : ''}
            </a>
            <div className={styles.track} aria-hidden="true">
              <span className={styles[edition.partial ? 'partial' : edition.kind]} style={{ width: `${100 * edition.records / maxRows}%` }} />
            </div>
            <span className={styles.value}>{format(edition.records)}</span>
          </li>
        ))}
      </ul>
      <p className={styles.note}>Rows can include alternate addresses, ranges, and repeat entries across years. They are not unique buildings or apartments. *2007 is missing the Bronx. 2003, 2004, 2006 and 2008 were not recovered. Select a year to view its source.</p>
    </figure>
  );
}

export function RegistrationRevisionsChart() {
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.title}>Same registration year, different reported totals</figcaption>
      <div className={styles.legend}>
        <span><i className={styles.earlier} /> Earlier report</span>
        <span><i className={styles.rgb} /> Later report</span>
      </div>
      <ul className={styles.revisionRows}>
        {registrationVintages.map((entry) => {
          const earlier = sumCounties(entry.earlier.counties);
          const later = sumCounties(entry.later.counties);
          return (
            <li key={entry.year}>
              <div className={styles.revisionHeader}>
                <strong>{entry.year} registrations</strong>
                <span>{signed(later - earlier)} ({((later / earlier - 1) * 100).toFixed(1)}%)</span>
              </div>
              {[{ ...entry.earlier, total: earlier, className: styles.earlier }, { ...entry.later, total: later, className: styles.rgb }].map((report) => (
                <div className={styles.revisionBar} key={report.report}>
                  <a href={report.url} target="_blank" rel="noopener noreferrer">{report.report} report</a>
                  <div className={styles.track} aria-hidden="true">
                    <span className={report.className} style={{ width: `${100 * report.total / 1000000}%` }} />
                  </div>
                  <span className={styles.value}>{format(report.total)}</span>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      <p className={styles.note}>Registered apartment counts summed over NYC's five counties, excluding exit registrations. Values reflect the data available when each HCR report was compiled, not changes in the same year's legal stock.</p>
    </figure>
  );
}

export function StabilizedStockFlowChart() {
  const extent = Math.max(...stockChanges.map((row) => Math.abs(row.additions - row.subtractions)));
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.title}>Estimated annual net change in stabilized units</figcaption>
      <div className={styles.legend}>
        <span><i className={styles.loss} /> Net loss</span>
        <span><i className={styles.gain} /> Net gain</span>
      </div>
      <ul className={styles.archiveRows}>
        {stockChanges.map((row) => {
          const net = row.additions - row.subtractions;
          return (
            <li key={row.year} className={styles.archiveRow}>
              <span>{row.year}</span>
              <div className={styles.divergingTrack} aria-hidden="true">
                <span className={net < 0 ? styles.loss : styles.gain} style={{ width: `${50 * Math.abs(net) / extent}%`, ...(net < 0 ? { right: '50%' } : { left: '50%' }) }} />
              </div>
              <span className={styles.value}>{signed(net)}</span>
            </li>
          );
        })}
      </ul>
      <p className={styles.note}>Source: <a href={stockChangesSource} target="_blank" rel="noopener noreferrer">NYC RGB, 2026 Changes Report, Appendix 8</a>. The report estimates recorded additions and subtractions; not every change can be measured.</p>
    </figure>
  );
}
