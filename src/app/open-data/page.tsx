import DownloadLink from '@/components/DownloadLink';
import DownloadAllButton from '@/components/DownloadAllButton';

import type { Metadata } from 'next';
import buildingsMetadata from './buildings-metadata.json';
import RentStabilizedTable from './RentStabilizedTable';
import MonthlyListingTable from './MonthlyListingTable';
import { REGISTRATIONS, RENT_STABILIZED_ARCHIVE, missingRegistrationYears } from './rent-stabilized-data';
import rentStyles from './RentStabilizedTable.module.css';

export const metadata: Metadata = {
  title: 'Open Data · FirstMover Open Data Project',
  description: 'Download free monthly NYC rental listing data as CSVs. Every listing tracked — prices, neighborhoods, and more. Updated monthly.',
  alternates: { canonical: '/open-data' },
  openGraph: { url: '/open-data' },
};

const DATA_BASE = 'https://raw.githubusercontent.com/benfwalla/firstmover-open-data-project/main/public/data';

const BUILDINGS_DATE = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York',
});

const MONTH_ABBRS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDownloadName(file: string): string {
  const [yyyy, mm] = file.replace('.csv', '').split('-');
  return `${yyyy}-${MONTH_ABBRS[+mm - 1]}-nyc-rental-listings.csv`;
}

const monthlyData = [
  { month: 'December 2026', file: '2026-12.csv', count: 10818 },
  { month: 'November 2026', file: '2026-11.csv', count: 14243 },
  { month: 'October 2026', file: '2026-10.csv', count: 15794 },
  { month: 'September 2026', file: '2026-09.csv', count: 15515 },
  { month: 'August 2026', file: '2026-08.csv', count: 21597 },
  { month: 'July 2026', file: '2026-07.csv', count: 25442 },
  { month: 'June 2026', file: '2026-06.csv', count: 25503 },
  { month: 'May 2026', file: '2026-05.csv', count: 22662 },
  { month: 'April 2026', file: '2026-04.csv', count: 15101 },
  { month: 'March 2026', file: '2026-03.csv', count: 20386 },
  { month: 'February 2026', file: '2026-02.csv', count: 16059 },
  { month: 'January 2026', file: '2026-01.csv', count: 17538 },
  { month: 'December 2025', file: '2025-12.csv', count: 15434 },
  { month: 'November 2025', file: '2025-11.csv', count: 11139, note: 'Data not available Nov 1–7' },
  { month: 'October 2025', file: '2025-10.csv', count: 16144, note: 'Data not available Oct 27–31' },
  { month: 'September 2025', file: '2025-09.csv', count: 22559 },
  { month: 'August 2025', file: '2025-08.csv', count: 24360 },
  { month: 'July 2025', file: '2025-07.csv', count: 27303 },
  { month: 'June 2025', file: '2025-06.csv', count: 24180 },
  { month: 'May 2025', file: '2025-05.csv', count: 25309 },
  { month: 'April 2025', file: '2025-04.csv', count: 21473 },
  { month: 'March 2025', file: '2025-03.csv', count: 19740 },
  { month: 'February 2025', file: '2025-02.csv', count: 12387 },
];

const COLUMNS = [
  { name: 'created_at_utc', desc: 'When FirstMover first recorded the listing (UTC), not the original posting time' },
  { name: 'available_date', desc: 'Move-in date' },
  { name: 'id', desc: 'Unique listing identifier' },
  { name: 'street', desc: 'Street address' },
  { name: 'unit', desc: 'Unit number' },
  { name: 'neighborhood', desc: 'Neighborhood name' },
  { name: 'borough', desc: 'NYC borough or NJ' },
  { name: 'zip_code', desc: 'ZIP code' },
  { name: 'state', desc: 'State (NY, NJ)' },
  { name: 'latitude', desc: 'Latitude' },
  { name: 'longitude', desc: 'Longitude' },
  { name: 'building_type', desc: 'Building type' },
  { name: 'bedrooms', desc: 'Bedroom count (0 = studio)' },
  { name: 'bathrooms', desc: 'Full bathrooms' },
  { name: 'half_baths', desc: 'Half bathrooms' },
  { name: 'sqft', desc: 'Square footage' },
  { name: 'furnished', desc: 'Whether the unit is furnished' },
  { name: 'is_new_development', desc: 'Whether the building is a new development' },
  { name: 'lease_months', desc: 'Lease term in months' },
  { name: 'months_free', desc: 'Free months offered' },
  { name: 'price', desc: 'Monthly asking rent' },
  { name: 'net_effective_price', desc: 'Net effective rent after concessions' },
  { name: 'no_fee', desc: 'Legacy StreetEasy no-fee flag. The designation was retired in June 2025; false or blank does not establish that a renter owes a fee.' },
  { name: 'source_group', desc: 'Listing source/brokerage' },
  { name: 'source_type', desc: 'Source type (e.g. PARTNER)' },
  { name: 'has_videos', desc: 'Whether the listing has video' },
  { name: 'has_3d_tour', desc: 'Whether the listing has a 3D tour' },
  { name: 'media_asset_count', desc: 'Total media assets' },
  { name: 'lead_photo_id', desc: 'Primary StreetEasy photo ID. URL pattern: https://photos.zillowstatic.com/fp/{id}-se_extra_large_1500_800.webp' },
  { name: 'photo_ids', desc: 'All StreetEasy photo IDs, comma-separated. URL pattern: https://photos.zillowstatic.com/fp/{id}-se_extra_large_1500_800.webp' },
  { name: 'open_house_start_utc', desc: 'Open house start time (UTC)' },
  { name: 'open_house_end_utc', desc: 'Open house end time (UTC)' },
  { name: 'open_house_appointment_only', desc: 'Whether open house is by appointment' },
  { name: 'url', desc: 'Full StreetEasy listing URL' },
];

const BUILDING_COLUMNS = [
  { name: "building_id", desc: "StreetEasy’s identifier for the building." },
  { name: "street", desc: "Street address as recorded by the source." },
  { name: "city", desc: "City or locality in the address." },
  { name: "state", desc: "State abbreviation in the address." },
  { name: "zip_code", desc: "Postal ZIP code. Read as text to preserve leading zeros." },
  { name: "latitude", desc: "Latitude of the building’s reported center, in decimal degrees." },
  { name: "longitude", desc: "Longitude of the building’s reported center, in decimal degrees." },
  { name: "bin", desc: "NYC Building Identification Number. Identifies a building." },
  { name: "bbl", desc: "NYC Borough-Block-Lot number. Identifies a tax lot, which may contain multiple buildings." },
  { name: "year_built", desc: "Original construction year as recorded by the source." },
  { name: "floor_count", desc: "Number of floors in the building." },
  { name: "residential_unit_count", desc: "Number of residential units in the building." },
  { name: "building_type", desc: "Building type as categorized by the source." },
  { name: "amenities", desc: "Building amenities, encoded as a JSON array." },
  { name: "doorman_types", desc: "Recorded doorman or lobby staffing types, as a JSON array." },
  { name: "parking_types", desc: "Recorded parking options, as a JSON array." },
  { name: "shared_outdoor_spaces", desc: "Recorded shared outdoor space types, as a JSON array." },
  { name: "storage_types", desc: "Recorded storage options, as a JSON array." },
  { name: "pets_cats_allowed", desc: "Whether cats are allowed. A blank means unknown, not no." },
  { name: "pets_dogs_allowed", desc: "Whether dogs are allowed. A blank means unknown, not no." },
  { name: "pets_max_dog_weight", desc: "Maximum dog weight reported by the source, if recorded." },
  { name: "slug", desc: "StreetEasy building page identifier used in the URL." },
  { name: "name", desc: "Building name, when one is recorded." },
  { name: "total_unit_count", desc: "Total units reported for the building, not just residential units." },
  { name: "building_status", desc: "Building status as recorded by the source." },
  { name: "policies", desc: "Recorded building policy categories, as a JSON array." },
  { name: "common_unit_features", desc: "Features reported across rental units in the building, as a JSON array. Not a guarantee for any particular unit." },
  { name: "building_class", desc: "NYC building class code as reported by the source." },
  { name: "building_class_description", desc: "Label for the reported NYC building class code." },
  { name: "has_abatements", desc: "Abatement flag as recorded by FirstMover. Not an official eligibility determination." },
  { name: "school_district", desc: "NYC school district number as reported by the source." },
  { name: "created_at", desc: "When FirstMover created this building record, in UTC." },
  { name: "updated_at", desc: "The update timestamp on the FirstMover record, in UTC. Not the CSV export time." },
  { name: "source_url", desc: "Link to the StreetEasy building page, where available." },
  { name: "building_summary", desc: "Short FirstMover-generated summary based on recorded year built, floor count, and residential unit count." },
];

export default function OpenDataPage() {
  const buildingsUpdatedAt: string | null = buildingsMetadata.lastUpdated;
  const missingRegistrationYearsList = missingRegistrationYears(REGISTRATIONS);
  const coverageNotes = monthlyData.flatMap((d) => {
    const note = d.note;
    return note ? [`${toDownloadName(d.file)}: ${note}`] : [];
  });
  const readmeText = [
    'FirstMover monthly rental listing data',
    '',
    'created_at_utc: When FirstMover first recorded the listing (UTC), not the original posting time.',
    'Files are grouped by UTC month of capture. They contain recorded listings, not a complete census of the rental market.',
    '',
    'Known collection gaps:',
    ...coverageNotes,
    '',
    'Column reference and current coverage notes: https://www.firstmovernyc.com/open-data#monthly-listing-data',
    '',
  ].join('\\n');
  const datasetJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'NYC Rental Listing Data',
    description: 'Monthly CSVs of rental listings FirstMover recorded. Files are grouped by UTC month of capture, not original posting date. 34 columns including asking rent, neighborhood, bedrooms, and square footage.',
    url: 'https://www.firstmovernyc.com/open-data',
    license: 'https://creativecommons.org/publicdomain/zero/1.0/',
    creator: {
      '@type': 'Organization',
      name: 'FirstMover',
      url: 'https://www.firstmovernyc.com',
    },
    temporalCoverage: monthlyData.length
      ? `${monthlyData[monthlyData.length - 1].file.replace('.csv', '')}/${monthlyData[0].file.replace('.csv', '')}`
      : undefined,
    spatialCoverage: {
      '@type': 'Place',
      name: 'New York City, NY',
    },
    distribution: monthlyData.map((d) => ({
      '@type': 'DataDownload',
      contentUrl: `https://raw.githubusercontent.com/benfwalla/firstmover-open-data-project/main/public/data/${d.file}`,
      encodingFormat: 'text/csv',
      name: d.month,
      description: d.note,
    })),
  };

  const archiveYears = RENT_STABILIZED_ARCHIVE.years;
  const archiveFirstYear = Math.min(...archiveYears);
  const archiveLastYear = Math.max(...archiveYears);
  const archiveMissingYears = missingRegistrationYears(archiveYears.map(year => ({ year })));
  const archivePartialEditions = REGISTRATIONS.filter(edition =>
    archiveYears.some(year => year === edition.year) && edition.coverage?.startsWith('PARTIAL:'),
  ).map(edition => `${edition.year}: ${edition.coverage!.replace('PARTIAL: ', '')}.`);
  const rentStabilizedJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': 'https://www.firstmovernyc.com/open-data#rent-stabilized-buildings',
    name: 'NYC Rent-Stabilized Building Registration Archive',
    description: [
      `FirstMover's cleaned archive of ${archiveYears.length} NYC building registration editions from ${archiveFirstYear} to ${archiveLastYear}, compiled from NYC Rent Guidelines Board and NYS Homes and Community Renewal records, including records obtained through public records requests.`,
      archiveMissingYears.length ? `Missing editions: ${archiveMissingYears.join(', ')}.` : '',
      ...archivePartialEditions,
      'Records describe address entries, not unique buildings or unit-level stabilization. Some editions are address-only.',
    ].filter(Boolean).join(' '),
    url: 'https://www.firstmovernyc.com/open-data#rent-stabilized-buildings',
    publisher: {
      '@type': 'Organization',
      name: 'FirstMover',
      url: 'https://www.firstmovernyc.com',
    },
    citation: 'https://www.firstmovernyc.com/open-data/rent-stabilized-sources',
    isAccessibleForFree: true,
    temporalCoverage: `${archiveFirstYear}/${archiveLastYear}`,
    spatialCoverage: {
      '@type': 'Place',
      name: 'New York City, NY',
    },
    distribution: {
      '@type': 'DataDownload',
      name: 'All registration editions and source manifest',
      contentUrl: RENT_STABILIZED_ARCHIVE.url,
      encodingFormat: 'application/zip',
    },
  };

  return (
    <div className="publication-section narrow">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(rentStabilizedJsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="section-header" style={{ marginBottom: '48px' }}>
        <h1 className="section-title" style={{ fontSize: '40px' }}>Open Data</h1>
        <p className="section-subtitle">Free NYC rental listing data.</p>
        <nav aria-label="Open Data sections" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 20px', marginTop: '16px', fontSize: '14px', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
          <a href="#monthly-listing-data">Monthly Listing Data</a>
          <a href="#buildings">Buildings</a>
          <a href="#rent-stabilized-buildings">Rent Stabilized Buildings</a>
        </nav>
      </div>

      <div id="monthly-listing-data" className="tool-card" style={{ scrollMarginTop: '88px' }}>
        <h3 className="tool-title">Monthly Listing Data</h3>
        <p className="tool-description" style={{ marginBottom: '12px' }}>
          Every month, we publish the rental listings FirstMover recorded for anyone to use. Each row reflects the listing as FirstMover first recorded it. Files are grouped by UTC month of capture, not original posting date. Subsequent changes, such as price or status updates, are not reflected here.
        </p>
        <p className="tool-description" style={{ marginBottom: '12px' }}>
          Each CSV contains 34 columns, referenced below. No copyrighted content like descriptions is reproduced. This project is not affiliated with or endorsed by StreetEasy or Zillow Group.
        </p>
        <p className="tool-description" style={{ marginBottom: '20px' }}>
          If you&rsquo;re a researcher that would like access to our real-time database, reach out at firstmovernyc@gmail.com for inquiry.
        </p>

        <div style={{ marginBottom: '20px', textAlign: 'right' }}>
          <DownloadAllButton files={monthlyData.map((d) => ({ url: `${DATA_BASE}/${d.file}`, downloadName: toDownloadName(d.file) }))} readmeText={readmeText} />
        </div>

        <MonthlyListingTable
          rows={monthlyData.map((d) => ({
            month: d.month,
            count: d.count,
            note: d.note,
            url: `${DATA_BASE}/${d.file}`,
            filename: toDownloadName(d.file),
          }))}
        />

        <details style={{ marginTop: '24px' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '15px', color: 'var(--text)', padding: '8px 0' }}>
            Column Reference (34 columns)
          </summary>
          <div className="table-wrapper" style={{ marginTop: '12px' }}>
            <table className="data-table" style={{ fontSize: '13px' }}>
              <thead>
                <tr>
                  <th style={{ width: '120px', minWidth: '100px' }}>Column</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {COLUMNS.map((col) => (
                  <tr key={col.name}>
                    <td><code style={{ fontSize: '11px', background: '#f5f5f5', padding: '2px 5px', borderRadius: '4px' }}>{col.name}</code></td>
                    <td style={{ color: '#666' }}>{col.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>

      {buildingsUpdatedAt && (
        <div id="buildings" className="tool-card" style={{ marginTop: '32px', scrollMarginTop: '88px' }}>
          <h3 className="tool-title">Buildings</h3>
          <p className="tool-description" style={{ marginBottom: '12px' }}>
            Building details from NYC rental listings tracked by FirstMover, including addresses, amenities, and pet policies where available. Building details reflect what we recorded and may have changed.
          </p>
          <p className="tool-description" style={{ marginBottom: '20px' }}>
            Last updated: <time dateTime={buildingsUpdatedAt}>{BUILDINGS_DATE.format(new Date(buildingsUpdatedAt))}</time>
          </p>
          <div className="table-wrapper">
            <table className="data-table" style={{ fontSize: '14px' }}>
              <thead>
                <tr>
                  <th>Dataset</th>
                  <th style={{ textAlign: 'right' }}>Buildings</th>
                  <th style={{ textAlign: 'right' }}>CSV</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 500 }}>Latest Buildings CSV</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {buildingsMetadata.rowCount.toLocaleString('en-US')}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <DownloadLink href={`${DATA_BASE}/buildings.csv?updated=${encodeURIComponent(buildingsUpdatedAt)}`} filename="nyc-rental-buildings.csv" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <details style={{ marginTop: '24px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '15px', color: 'var(--text)', padding: '8px 0' }}>
              Column Reference ({BUILDING_COLUMNS.length} columns)
            </summary>
            <p className="tool-description" style={{ margin: '8px 0' }}>
              Blank fields mean no value was recorded. An empty list means no entries were recorded, not necessarily that none exist.
            </p>
            <div className="table-wrapper" style={{ marginTop: '12px' }}>
              <table className="data-table" style={{ fontSize: '13px' }}>
                <thead>
                  <tr>
                    <th style={{ width: '120px', minWidth: '100px' }}>Column</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {BUILDING_COLUMNS.map((col) => (
                    <tr key={col.name}>
                      <td><code style={{ fontSize: '11px', background: '#f5f5f5', padding: '2px 5px', borderRadius: '4px' }}>{col.name}</code></td>
                      <td style={{ color: '#666' }}>{col.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}

      <div id="rent-stabilized-buildings" className="tool-card" style={{ marginTop: '32px', scrollMarginTop: '88px' }}>
        <h3 className="tool-title">Rent Stabilized Buildings</h3>
        <p className="tool-description" style={{ marginBottom: '12px' }}>
          The NYC Rent Guidelines Board (RGB) publishes rent-stabilized building data across all five boroughs. We have digitized available annual HCR registration records into searchable spreadsheets and CSVs, with coordinates where available. Address-only editions omit block, lot and building status fields.
        </p>
        <p className="tool-description" style={{ marginBottom: '20px' }}>
          The Rent Guidelines Board notes its data &ldquo;...do not indicate which apartments in these buildings are rent stabilized, but rather, only those buildings that contain at least one rent stabilized unit.&rdquo; This is a hobby project and is not affiliated with NYC.gov.
        </p>
        {missingRegistrationYearsList.length > 0 && (
          <p className="tool-description" style={{ marginBottom: '16px' }}>
            Years not yet included: {missingRegistrationYearsList.join(', ')}. These are gaps in our archive, not evidence of a change in rent stabilization.
          </p>
        )}
        <div style={{ marginBottom: '20px', textAlign: 'right' }}>
          <a className={rentStyles.downloadAll} href={RENT_STABILIZED_ARCHIVE.url} aria-label="Download all rent stabilized building registrations as ZIP" download="firstmover-nyc-rent-stabilized-buildings.zip">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />
            </svg>
            Download All (.zip)
          </a>
        </div>
        <RentStabilizedTable />
      </div>
    </div>
  );
}
