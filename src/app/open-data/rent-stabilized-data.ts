export const RGB_BUILDING_LISTS = 'https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/';

export const REGISTRATIONS = [
  { year: 2025, sheetId: '1_Aij5qb-g_Clk_SL4K01gcoMYHSuFw5Wt-HHLbIdYfk', allTab: 1072009834, uploaded: '2026/11', publication: 'November 2026', sourcePage: RGB_BUILDING_LISTS },
  { year: 2024, sheetId: '1Ix3L6cHrnYKZjHbEzD0vM1BFU3PyoIYhXhun0uv4Tz8', allTab: 1536310432, uploaded: '2025/12', publication: 'December 2025', sourcePage: `https://web.archive.org/web/20260313011527/${RGB_BUILDING_LISTS}` },
  { year: 2023, sheetId: '1_yUjWl9Z1z6T_8oRqXscOU6KFV25ECYgVO69lORFyxI', allTab: 0, uploaded: '2024/11', publication: 'November 2024', sourcePage: `https://web.archive.org/web/20250329200226/${RGB_BUILDING_LISTS}` },
] as const;

export type Registration = (typeof REGISTRATIONS)[number];
export const BOROUGHS = ['Manhattan', 'Brooklyn', 'Bronx', 'Queens', 'Staten Island'] as const;

export function registrationLinks(edition: Registration) {
  const sheet = `https://docs.google.com/spreadsheets/d/${edition.sheetId}`;
  return {
    sheet: `${sheet}/edit#gid=${edition.allTab}`,
    csv: `${sheet}/export?format=csv&gid=${edition.allTab}`,
    source: edition.sourcePage,
  };
}

export function sourcePdf(edition: Registration, borough: (typeof BOROUGHS)[number]) {
  return `https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/${edition.uploaded}/${edition.year}-DHCR-Bldg-File-${borough.replaceAll(' ', '-')}.pdf`;
}
