import archiveData from '../data/rent-stabilization-history.json';

export const registrationArchive = archiveData;

// Five NYC counties in order: Bronx, Kings, New York, Queens, Richmond.
// Keep source report vintages separate: a later release can include late registrations.
export const registrationVintages = [
  {
    year: 2021,
    earlier: { report: 2022, url: 'https://hcr.ny.gov/system/files/documents/2022/12/rent-annual-report-2022_final.pdf#page=5', counties: [208208, 236944, 243955, 158740, 8254] },
    later: { report: 2024, url: 'https://hcr.ny.gov/system/files/documents/2024/12/ora-rent-annual-report-2024-241231.pdf#page=5', counties: [228301, 268059, 260386, 168129, 9012] },
  },
  {
    year: 2022,
    earlier: { report: 2023, url: 'https://hcr.ny.gov/system/files/documents/2024/01/key-metrics-of-the-rent-regulated-system-2023.pdf#page=2', counties: [210340, 240731, 245244, 162646, 7611] },
    later: { report: 2025, url: 'https://hcr.ny.gov/system/files/documents/2025/12/ora_2025-annual-report_final.pdf#page=5', counties: [241878, 284166, 262116, 175640, 8871] },
  },
  {
    year: 2023,
    earlier: { report: 2024, url: 'https://hcr.ny.gov/system/files/documents/2024/12/ora-rent-annual-report-2024-241231.pdf#page=5', counties: [218830, 250538, 245612, 165611, 7597] },
    later: { report: 2025, url: 'https://hcr.ny.gov/system/files/documents/2025/12/ora_2025-annual-report_final.pdf#page=5', counties: [245062, 288353, 261947, 179128, 8932] },
  },
] as const;

export function sumCounties(counties: readonly number[]) {
  return counties.reduce((total, count) => total + count, 0);
}

// RGB 2026 Changes Report, Appendix 8, page 16. These are estimated
// additions and subtractions, not a census of the stock.
export const stockChangesSource = 'https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2026/05/2026-Changes.pdf#page=16';
export const stockChanges = [
  { year: 2019, additions: 8819, subtractions: 11263 },
  { year: 2020, additions: 4279, subtractions: 6632 },
  { year: 2021, additions: 6439, subtractions: 5424 },
  { year: 2022, additions: 4379, subtractions: 6969 },
  { year: 2023, additions: 5524, subtractions: 9694 },
  { year: 2024, additions: 25940, subtractions: 11042 },
  { year: 2025, additions: 32745, subtractions: 11464 },
] as const;
