import { expect, test } from 'bun:test';
import { REGISTRATIONS, RGB_BUILDING_LISTS, registrationLinks, missingRegistrationYears, RENT_STABILIZED_ARCHIVE } from '../src/app/(marketing)/open-data/rent-stabilized-data';

test('registration editions are unique and ordered newest first; CSV targets the matching All tab', () => {
  const years = REGISTRATIONS.map(x => x.year);
  expect(years).toEqual([...new Set(years)].sort((a, b) => b - a));
  const existing = REGISTRATIONS.filter(x => [2025, 2024, 2023].includes(x.year));
  expect(existing.map(x => x.year)).toEqual([2025, 2024, 2023]);
  expect(existing.map(x => x.allTab)).toEqual([1072009834, 1536310432, 0]);
  for (const edition of REGISTRATIONS) {
    const links = registrationLinks(edition);
    expect(new URL(links.csv).searchParams.get('format')).toBe('csv');
    expect(new URL(links.csv).searchParams.get('gid')).toBe(String(edition.allTab));
    expect(links.sheet.endsWith(`#gid=${edition.allTab}`)).toBe(true);
    expect(links.sheet).toContain(edition.sheetId);
  }
});
test('source files remain year-specific and all five original borough PDFs are preserved in recent editions', () => {
  const existing = REGISTRATIONS.filter(x => [2025, 2024, 2023].includes(x.year));
  const urls = existing.flatMap(x => x.sourceFiles.map(file => file.url));
  expect(new Set(urls).size).toBe(15);
  expect(existing[2].sourceFiles.find(x => x.label === 'Staten Island')?.url).toBe('https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2024/11/2023-DHCR-Bldg-File-Staten-Island.pdf');
  expect(existing[1].sourceFiles.find(x => x.label === 'Queens')?.url).toContain('/2025/12/2024-DHCR-Bldg-File-Queens.pdf');
  expect(existing[0].sourceFiles.find(x => x.label === 'Manhattan')?.url).toContain('/2026/11/2025-DHCR-Bldg-File-Manhattan.pdf');
  for (const edition of REGISTRATIONS) {
    expect(edition.sourceFiles.length).toBeGreaterThan(0);
    expect(new Set(edition.sourceFiles.map(file => file.url)).size).toBe(edition.sourceFiles.length);
    expect(edition.sourceFiles.every(file => new URL(file.url).protocol === 'https:')).toBe(true);
  }
});

test('Source links open the live RGB website or the verified archived edition', () => {
  const current = REGISTRATIONS.find(x => x.year === 2025)!;
  const edition2024 = REGISTRATIONS.find(x => x.year === 2024)!;
  const edition2023 = REGISTRATIONS.find(x => x.year === 2023)!;
  expect(registrationLinks(current).source).toBe(RGB_BUILDING_LISTS);
  expect(registrationLinks(edition2024).source).toBe(`https://web.archive.org/web/20260313011527/${RGB_BUILDING_LISTS}`);
  expect(registrationLinks(edition2023).source).toBe(`https://web.archive.org/web/20250329200226/${RGB_BUILDING_LISTS}`);
});

test('missing years show gaps only between included editions', () => {
  expect(missingRegistrationYears([])).toEqual([]);
  expect(missingRegistrationYears([{year: 2025}])).toEqual([]);
  expect(missingRegistrationYears([{year: 2025}, {year: 2024}, {year: 2022}, {year: 2020}])).toEqual([2023, 2021]);
  expect(missingRegistrationYears([{year: 2020}, {year: 2024}])).toEqual([2023, 2022, 2021]);
});

test('archive is a direct public HTTPS link, independent of monthly listings', () => {
  expect(new URL(RENT_STABILIZED_ARCHIVE.url).protocol).toBe('https:');
  expect(RENT_STABILIZED_ARCHIVE.url).not.toContain('nyc-rental-listings');
  expect(REGISTRATIONS.map(edition => edition.year)).toEqual([...RENT_STABILIZED_ARCHIVE.years]);
});

test('2017–2025 have no gaps; HCR address-only releases retain exact source files and caveats', () => {
  expect(REGISTRATIONS.filter(x => x.year >= 2017 && x.year <= 2025).map(x => x.year)).toEqual([2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017]);
  const y2019 = REGISTRATIONS.find(x => x.year === 2019)!;
  const y2021 = REGISTRATIONS.find(x => x.year === 2021)!;
  expect(y2019.origin).toBe('HCR');
  expect(y2021.origin).toBe('HCR');
  expect(y2019.note).toBe('Address-only');
  expect(y2021.note).toBe('Address-only');
  expect(y2019.sourceFiles[0].url).toBe('https://hcr.ny.gov/system/files/documents/2020/12/hcr_rentreg_bldg_supportingdata_2019.csv');
  expect(y2021.sourceFiles[0].url).toBe('https://hcr.ny.gov/system/files/documents/2023/01/hcr_rentreg_bldg_supportingdata_2021.csv');
  expect(REGISTRATIONS.find(x => x.year === 2002)?.origin).toBe('HCR / FOIL');
  expect(REGISTRATIONS.find(x => x.year === 2005)?.note).toContain('Possibly incomplete');
});

test('historical coverage is honest about missing and incomplete years', () => {
  expect(REGISTRATIONS).toHaveLength(20);
  expect(missingRegistrationYears(REGISTRATIONS)).toEqual([2008, 2006, 2004, 2003]);
  const partial = REGISTRATIONS.find(x => x.year === 2007)!;
  expect(partial.note).toContain('Partial');
  expect(partial.sourceFiles).toHaveLength(4);
  expect(partial.sourceFiles.some(x => x.label === 'Bronx')).toBe(false);
  expect(REGISTRATIONS.find(x => x.year === 2010)?.sourceFiles).toHaveLength(5);
  expect(REGISTRATIONS.find(x => x.year === 2010)?.note).toBe('LOT caveat');
  expect(REGISTRATIONS.find(x => x.year === 2011)?.note).toBe('LOT caveat');
});
