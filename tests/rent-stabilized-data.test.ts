import { expect, test } from 'bun:test';
import { BOROUGHS, REGISTRATIONS, registrationLinks, sourcePdf } from '../src/app/open-data/rent-stabilized-data';

test('registration editions are ordered newest first; CSV targets All tab', () => {
  expect(REGISTRATIONS.map(x => x.year)).toEqual([2025, 2024, 2023]);
  expect(REGISTRATIONS.map(x => x.allTab)).toEqual([1072009834, 1536310432, 0]);
  for (const edition of REGISTRATIONS) {
    const links = registrationLinks(edition);
    expect(new URL(links.csv).searchParams.get('format')).toBe('csv');
    expect(new URL(links.csv).searchParams.get('gid')).toBe(String(edition.allTab));
    expect(links.sheet.endsWith(`#gid=${edition.allTab}`)).toBe(true);
    expect(links.source).toBe(`/open-data/rent-stabilized-sources#registrations-${edition.year}`);
  }
});
test('source PDFs are year-specific and cover all five boroughs', () => {
  const urls = REGISTRATIONS.flatMap(x => BOROUGHS.map(b => sourcePdf(x, b)));
  expect(new Set(urls).size).toBe(15);
  expect(sourcePdf(REGISTRATIONS[2], 'Staten Island')).toBe('https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2024/11/2023-DHCR-Bldg-File-Staten-Island.pdf');
  expect(sourcePdf(REGISTRATIONS[1], 'Queens')).toContain('/2025/12/2024-DHCR-Bldg-File-Queens.pdf');
  expect(sourcePdf(REGISTRATIONS[0], 'Manhattan')).toContain('/2026/11/2025-DHCR-Bldg-File-Manhattan.pdf');
});
