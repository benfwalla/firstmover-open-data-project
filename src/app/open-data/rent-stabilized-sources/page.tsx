import type { Metadata } from 'next';
import { REGISTRATIONS, RGB_BUILDING_LISTS, REGISTRATION_ORIGIN_LABELS } from '../rent-stabilized-data';

export const metadata: Metadata = {
  title: 'Rent Stabilized Buildings: Source Records · FirstMover',
  description: 'Original NYC Rent Guidelines Board and HCR building registration records by year.',
  alternates: { canonical: '/open-data/rent-stabilized-sources' },
};

export default function RentStabilizedSourcesPage() {
  return (
    <div className="publication-section narrow">
      <div className="section-header">
        <a href="/open-data#rent-stabilized-buildings" style={{ fontSize: 14, textDecoration: 'underline' }}>← Open Data</a>
        <h1 className="section-title" style={{ marginTop: 16 }}>Rent Stabilized Buildings: Sources</h1>
        <p className="section-subtitle">Original NYS HCR registration records published by the NYC Rent Guidelines Board or obtained from government archives. The Board&apos;s <a href={RGB_BUILDING_LISTS} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>official website</a> displays the latest edition; older records are linked below.</p>
      </div>
      {REGISTRATIONS.map(edition => (
        <section key={edition.year} id={`registrations-${edition.year}`} className="tool-card" style={{ marginBottom: 24, scrollMarginTop: 88 }}>
          <h2 className="tool-title">{edition.year} registrations</h2>
          {edition.publication && <p className="tool-description" style={{ marginBottom: 12 }}>Published {edition.publication}</p>}
          <p className="tool-description" style={{ marginBottom: 12 }}>{edition.originDetail || REGISTRATION_ORIGIN_LABELS[edition.origin]}</p>
          {edition.coverage && <p className="tool-description" style={{ marginBottom: 12 }}>{edition.coverage}{edition.rows !== undefined ? ` · ${edition.rows.toLocaleString('en-US')} address records` : ''}</p>}
          {(edition.noteDetail || edition.note) && <p className="tool-description" style={{ marginBottom: 12 }}>{edition.noteDetail || edition.note}</p>}
          <div className="table-wrapper">
            <table className="data-table" style={{ fontSize: 14 }}>
              <thead><tr><th scope="col">Record</th><th scope="col" style={{ textAlign: 'right' }}>Source file</th></tr></thead>
              <tbody>{edition.sourceFiles.map(file => (
                <tr key={file.url}>
                  <td>{file.label}</td>
                  <td style={{ textAlign: 'right' }}><a href={file.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }} aria-label={`Open ${edition.year} ${file.label} source ${file.format}`}>{file.format} ↗</a></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
