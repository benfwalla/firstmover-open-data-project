import type { Metadata } from 'next';
import { BOROUGHS, REGISTRATIONS, RGB_BUILDING_LISTS, sourcePdf } from '../rent-stabilized-data';

export const metadata: Metadata = {
  title: 'Rent Stabilized Buildings: Source PDFs · FirstMover',
  description: 'Original NYC Rent Guidelines Board building registration PDFs by borough and registration year.',
  alternates: { canonical: '/open-data/rent-stabilized-sources' },
};

export default function RentStabilizedSourcesPage() {
  return (
    <div className="publication-section narrow">
      <div className="section-header">
        <a href="/open-data#rent-stabilized-buildings" style={{ fontSize: 14, textDecoration: 'underline' }}>← Open Data</a>
        <h1 className="section-title" style={{ marginTop: 16 }}>Rent Stabilized Buildings: Sources</h1>
        <p className="section-subtitle">Original NYS HCR registration PDFs published by the NYC Rent Guidelines Board. The Board&apos;s <a href={RGB_BUILDING_LISTS} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>official website</a> displays the latest edition; older editions are linked below by their original PDF URLs.</p>
      </div>
      {REGISTRATIONS.map(edition => (
        <section key={edition.year} id={`registrations-${edition.year}`} className="tool-card" style={{ marginBottom: 24, scrollMarginTop: 88 }}>
          <h2 className="tool-title">{edition.year} registrations</h2>
          <p className="tool-description" style={{ marginBottom: 12 }}>Published {edition.publication}</p>
          <div className="table-wrapper">
            <table className="data-table" style={{ fontSize: 14 }}>
              <thead><tr><th scope="col">Borough</th><th scope="col" style={{ textAlign: 'right' }}>Source PDF</th></tr></thead>
              <tbody>{BOROUGHS.map(borough => (
                <tr key={borough}>
                  <td>{borough}</td>
                  <td style={{ textAlign: 'right' }}><a href={sourcePdf(edition, borough)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }} aria-label={`Open ${edition.year} ${borough} source PDF`}>PDF ↗</a></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
