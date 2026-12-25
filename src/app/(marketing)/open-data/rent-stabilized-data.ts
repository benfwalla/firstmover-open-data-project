export const RGB_BUILDING_LISTS = 'https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/';
export const BOROUGHS = ['Manhattan', 'Brooklyn', 'Bronx', 'Queens', 'Staten Island'] as const;

export type RegistrationOrigin = 'RGB' | 'HCR' | 'HCR / FOIL';

export const REGISTRATION_ORIGIN_LABELS: Record<RegistrationOrigin, string> = {
  RGB: 'NYC Rent Guidelines Board',
  HCR: 'New York State Homes and Community Renewal',
  'HCR / FOIL': 'HCR records obtained through a Freedom of Information Law request',
};

type SourceFile = {
  label: string;
  url: string;
  format: 'PDF' | 'XLSX' | 'CSV' | 'Source';
};

export type Registration = {
  year: number;
  sheetId: string;
  allTab: number;
  origin: RegistrationOrigin;
  originDetail?: string;
  coverage?: string;
  rows?: number;
  sourcePage: string;
  sourceFiles: readonly SourceFile[];
  publication?: string;
  note?: string;
  noteDetail?: string;
};

function rgbPdfFiles(year: number, uploaded: string): SourceFile[] {
  return BOROUGHS.map(borough => ({
    label: borough,
    format: 'PDF',
    url: `https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/${uploaded}/${year}-DHCR-Bldg-File-${borough.replaceAll(' ', '-')}.pdf`,
  }));
}

export const REGISTRATIONS: readonly Registration[] = [
  { year: 2025, sheetId: '1_Aij5qb-g_Clk_SL4K01gcoMYHSuFw5Wt-HHLbIdYfk', allTab: 1072009834, publication: 'November 2026', origin: 'RGB', sourcePage: RGB_BUILDING_LISTS, sourceFiles: rgbPdfFiles(2025, '2026/11') },
  { year: 2024, sheetId: '1Ix3L6cHrnYKZjHbEzD0vM1BFU3PyoIYhXhun0uv4Tz8', allTab: 1536310432, publication: 'December 2025', origin: 'RGB', sourcePage: `https://web.archive.org/web/20260313011527/${RGB_BUILDING_LISTS}`, sourceFiles: rgbPdfFiles(2024, '2025/12') },
  { year: 2023, sheetId: '1_yUjWl9Z1z6T_8oRqXscOU6KFV25ECYgVO69lORFyxI', allTab: 0, publication: 'November 2024', origin: 'RGB', sourcePage: `https://web.archive.org/web/20250329200226/${RGB_BUILDING_LISTS}`, sourceFiles: rgbPdfFiles(2023, '2024/11') },
  {
    "year": 2022,
    "sheetId": "1b49xV2iGTdVv_My760MyCLOVwgujRISE9a149EUw8RA",
    "allTab": 1654495445,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board / HCR registration lists",
    "coverage": "All five boroughs",
    "rows": 44777,
    "sourcePage": "https://web.archive.org/web/20231108183934/https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2023/11/2022-DHCR-Manhattan.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2023/11/2022-DHCR-Brooklyn.pdf",
        "format": "PDF"
      },
      {
        "label": "Bronx",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2023/11/2022-DHCR-Bronx.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2023/11/2022-DHCR-Queens.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2023/11/2022-DHCR-Staten-Island.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2021,
    "sheetId": "1o7kwapYNeygWRqXQsnSsT_pecv3Pr4Wu-xq5iAgMjVo",
    "allTab": 373686363,
    "origin": "HCR",
    "originDetail": "NYS Homes and Community Renewal annual-report supporting address CSV",
    "coverage": "All five boroughs",
    "rows": 41213,
    "sourcePage": "https://hcr.ny.gov/system/files/documents/2022/12/rent-annual-report-2022_final.pdf#page=4",
    "sourceFiles": [
      {
        "label": "Original address list",
        "url": "https://hcr.ny.gov/system/files/documents/2023/01/hcr_rentreg_bldg_supportingdata_2021.csv",
        "format": "CSV"
      }
    ],
    "note": "Address-only",
    "noteDetail": "Address-only source: block, lot and building status absent. Slash-separated numbers preserved. Coordinates are exact, unambiguous modern address matches where available."
  },
  {
    "year": 2020,
    "sheetId": "1XCaSiz_gpNe78moHvZHvyXFUhE5WX-TsvUhWSLERiy8",
    "allTab": 1145115229,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board / HCR registration lists",
    "coverage": "All five boroughs",
    "rows": 44331,
    "sourcePage": "https://web.archive.org/web/20230101235326/https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2021/12/2020-DHCR-Bldg-Manhattan.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2021/12/2020-DHCR-Bldg-Brooklyn.pdf",
        "format": "PDF"
      },
      {
        "label": "Bronx",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2021/12/2020-DHCR-Bldg-Bronx.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2021/12/2020-DHCR-Bldg-Queens.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2021/12/2020-DHCR-Bldg-Staten-Island.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2019,
    "sheetId": "1IvmPESm5HRGDUU3iS_C9JKKr5MGj2cVQf0mUGYxB0Rs",
    "allTab": 1940229681,
    "origin": "HCR",
    "originDetail": "NYS Homes and Community Renewal annual-report supporting address CSV",
    "coverage": "All five boroughs",
    "rows": 42946,
    "sourcePage": "https://hcr.ny.gov/system/files/documents/2021/05/rent-2020-annual-review-final.pdf#page=23",
    "sourceFiles": [
      {
        "label": "Original address list",
        "url": "https://hcr.ny.gov/system/files/documents/2020/12/hcr_rentreg_bldg_supportingdata_2019.csv",
        "format": "CSV"
      }
    ],
    "note": "Address-only",
    "noteDetail": "Address-only source: block, lot and building status absent. Slash-separated numbers preserved. 2019 has 18 duplicate source records, preserved. Coordinates are exact, unambiguous modern address matches where available."
  },
  {
    "year": 2018,
    "sheetId": "1LUMw4gZkQgZnlzCzRYu_3RmOF3XWMhDXMLMTYSAfXls",
    "allTab": 1669546010,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board / HCR registration lists",
    "coverage": "All five boroughs",
    "rows": 48408,
    "sourcePage": "https://web.archive.org/web/20200814023031/https://rentguidelinesboard.cityofnewyork.us/resources/rent-stabilized-building-lists/",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2020/07/2018-HCR-Manhattan.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2020/07/2018-HCR-Brooklyn.pdf",
        "format": "PDF"
      },
      {
        "label": "Bronx",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2020/07/2018-HCR-Bronx.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2020/07/2018-HCR-Queens.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2020/07/2018-HCR-Staten-Island.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2017,
    "sheetId": "1SNYNObsZLKfXPcvHijUkmbkUo2vIOnZXiE4ZlTdOyZE",
    "allTab": 622930891,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board / HCR registration lists",
    "coverage": "All five boroughs",
    "rows": 45939,
    "sourcePage": "https://web.archive.org/web/20190602022725/https://www1.nyc.gov/site/rentguidelinesboard/resources/rent-stabilized-building-lists.page",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/10/2017manhattanbldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/10/2017brooklynbldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Bronx",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/10/2017bronxbldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/10/2017queensbldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://rentguidelinesboard.cityofnewyork.us/wp-content/uploads/2019/10/2017statenislbldgs.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2016,
    "sheetId": "125hA4ckS2JOp-i2oyw7SNVuWeD9-Mjn8Be0DihFtHD0",
    "allTab": 326600315,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board original borough PDFs preserved by Mayor’s Office of Data Analytics (MODA-NYC)",
    "coverage": "All five boroughs",
    "rows": 44798,
    "sourcePage": "https://web.archive.org/web/20171223195253/http://www1.nyc.gov:80/site/rentguidelinesboard/resources/rent-stabilized-building-lists.page",
    "sourceFiles": [
      {
        "label": "Bronx",
        "url": "https://raw.githubusercontent.com/MODA-NYC/DHCR_RentStabData/master/dhcr_bronx.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://raw.githubusercontent.com/MODA-NYC/DHCR_RentStabData/master/dhcr_brooklyn.pdf",
        "format": "PDF"
      },
      {
        "label": "Manhattan",
        "url": "https://raw.githubusercontent.com/MODA-NYC/DHCR_RentStabData/master/dhcr_manhattan.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://raw.githubusercontent.com/MODA-NYC/DHCR_RentStabData/master/dhcr_queens.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://raw.githubusercontent.com/MODA-NYC/DHCR_RentStabData/master/dhcr_statenisl.pdf",
        "format": "PDF"
      }
    ],
    "noteDetail": "Archived NYC RGB Manhattan PDF hash identical to the MODA preserved original."
  },
  {
    "year": 2015,
    "sheetId": "1tPm_Fcm78fqjAAva9cwVknmJqXKyk-zP8EWKU8n6OqQ",
    "allTab": 1810746565,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board original borough PDFs (Wayback archive)",
    "coverage": "All five boroughs",
    "rows": 44578,
    "sourcePage": "https://web.archive.org/web/20170316083809/http://www.nycrgb.org/html/resources/zip.html",
    "sourceFiles": [
      {
        "label": "Bronx",
        "url": "https://web.archive.org/web/20170921072830id_/http://www.nycrgb.org:80/downloads/resources/sta_bldngs/2015BronxBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://web.archive.org/web/20170329115400id_/http://www.nycrgb.org:80/downloads/resources/sta_bldngs/2015BrooklynBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Manhattan",
        "url": "https://web.archive.org/web/20170611215947id_/http://nycrgb.org/downloads/resources/sta_bldngs/2015ManhattanBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://web.archive.org/web/20170611201423id_/http://nycrgb.org/downloads/resources/sta_bldngs/2015QueensBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://web.archive.org/web/20170611203159id_/http://nycrgb.org/downloads/resources/sta_bldngs/2015StatenIslBldgs.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2014,
    "sheetId": "1WkOhhUUvdnn7R1fp31emJwfBsNgpXMe_QaxDen9YMQ8",
    "allTab": 529056213,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board original borough PDFs (Wayback archive)",
    "coverage": "All five boroughs",
    "rows": 44365,
    "sourcePage": "https://web.archive.org/web/20160102081651/http://www.nycrgb.org:80/html/resources/zip.html?",
    "sourceFiles": [
      {
        "label": "Bronx",
        "url": "https://web.archive.org/web/20160322233345id_/http://nycrgb.org/downloads/resources/sta_bldngs/2014BronxBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://web.archive.org/web/20151123000152id_/http://nycrgb.org:80/downloads/resources/sta_bldngs/2014BrooklynBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Manhattan",
        "url": "https://web.archive.org/web/20160322235249id_/http://nycrgb.org/downloads/resources/sta_bldngs/2014ManhattanBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://web.archive.org/web/20151112043935id_/http://www.nycrgb.org:80/downloads/resources/sta_bldngs/2014QueensBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://web.archive.org/web/20151112043945id_/http://www.nycrgb.org:80/downloads/resources/sta_bldngs/2014StatenIslBldgs.pdf",
        "format": "PDF"
      }
    ]
  },
  {
    "year": 2013,
    "sheetId": "1WxEDaw2nZkpgCfRTCbnoyO0OciOee51IeZ8vaw_MkDU",
    "allTab": 2134490600,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "Citywide (older workbook fields vary)",
    "rows": 44816,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2013%20DHCR-5%20Boros.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2013%20DHCR-5%20Boros.xlsx",
        "format": "XLSX"
      }
    ],
    "noteDetail": "Original five borough tabs. Bronx city field absent in original worksheet."
  },
  {
    "year": 2012,
    "sheetId": "1vXQeuhqEA8VeAZRQ3KpR7732kNIwFh9yfLqQPPp-BAU",
    "allTab": 330018011,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "Citywide (older workbook fields vary)",
    "rows": 44852,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2012%20DHCR%20Bldg%20File.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2012%20DHCR%20Bldg%20File.xlsx",
        "format": "XLSX"
      }
    ],
    "noteDetail": "Original five borough tabs match Citywide total exactly; individual tabs identify borough. City field absent. 44 incomplete alternate address slots retained."
  },
  {
    "year": 2011,
    "sheetId": "1Q5jY_1bG9B6fNEITT924d5KKbb2QJF6vmLcf9XBEPJ0",
    "allTab": 1631380850,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "Citywide (older workbook fields vary)",
    "rows": 43066,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2011%20DHCR.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2011%20DHCR.xlsx",
        "format": "XLSX"
      }
    ],
    "note": "LOT caveat",
    "noteDetail": "Original citywide 5boros sheet has 41,880 rows; individual borough tabs duplicate the same records except one extra Manhattan row. County and city supplied by original citywide sheet. 348 incomplete address slots retained. The LOT fields show apparent source truncation; exclude 2011 from BBL trend comparisons."
  },
  {
    "year": 2010,
    "sheetId": "1zLtq35qqPENIka35X8kCBpO4AFUQzkr9OGDk2rxqzek",
    "allTab": 1084361227,
    "origin": "RGB",
    "originDetail": "NYC Rent Guidelines Board original borough PDFs (Wayback archive)",
    "coverage": "All five boroughs",
    "rows": 42512,
    "sourcePage": "https://web.archive.org/web/20120208010645/http://nycrgb.org:80/html/resources/zip.html",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://web.archive.org/web/20161019201301id_/http://nycrgb.org:80/downloads/resources/sta_bldngs/2010ManhattanBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://web.archive.org/web/20150611043450id_/http://www.nycrgb.org/downloads/resources/sta_bldngs/2010BrooklynBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Bronx",
        "url": "https://web.archive.org/web/20111011142250id_/http://housingnyc.com/downloads/resources/sta_bldngs/2010BronxBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://web.archive.org/web/20111011141246id_/http://housingnyc.com/downloads/resources/sta_bldngs/2010QueensBldgs.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://web.archive.org/web/20111011140143id_/http://housingnyc.com/downloads/resources/sta_bldngs/2010StatenIslBldgs.pdf",
        "format": "PDF"
      }
    ],
    "note": "LOT caveat",
    "noteDetail": "All original PDF LOT fields are at most two digits; apparent source truncation. Original values preserved exactly; exclude 2010 from BBL trend comparisons."
  },
  {
    "year": 2009,
    "sheetId": "1mY_3HVDeNvxRZ0J8HXSlFIAIkm_MhExQG_Nc8YBxawc",
    "allTab": 1638460135,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "Citywide (older workbook fields vary)",
    "rows": 42630,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2009%20DHCR.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2009%20DHCR.xlsx",
        "format": "XLSX"
      }
    ],
    "noteDetail": "Original five borough tabs; three possible address slots per row."
  },
  {
    "year": 2007,
    "sheetId": "1uKJ6JiuENpKWJbxNEtenPjknAyvkpy15QfAPmdo9iXQ",
    "allTab": 1102096534,
    "origin": "RGB",
    "originDetail": "Original NYC Rent Guidelines Board borough PDFs (Wayback archive)",
    "coverage": "PARTIAL: Manhattan, Brooklyn, Queens, Staten Island only; Bronx not recovered",
    "rows": 36637,
    "sourcePage": "https://web.archive.org/web/20090223222834/http://www.housingnyc.com:80/html/resources/zip.html",
    "sourceFiles": [
      {
        "label": "Manhattan",
        "url": "https://web.archive.org/web/20090824053224id_/http://www.housingnyc.com:80/downloads/resources/sta_bldngs/DHCR2007-Manhattan.pdf",
        "format": "PDF"
      },
      {
        "label": "Brooklyn",
        "url": "https://web.archive.org/web/20100102165905id_/http://housingnyc.com/downloads/resources/sta_bldngs/DHCR2007-Brooklyn.pdf",
        "format": "PDF"
      },
      {
        "label": "Queens",
        "url": "https://web.archive.org/web/20081010063853id_/http://www.housingnyc.com:80/downloads/resources/sta_bldngs/DHCR2007-Queens.pdf",
        "format": "PDF"
      },
      {
        "label": "Staten Island",
        "url": "https://web.archive.org/web/20100102170219id_/http://housingnyc.com/downloads/resources/sta_bldngs/DHCR2007-SI.pdf",
        "format": "PDF"
      }
    ],
    "note": "Partial — no Bronx",
    "noteDetail": "PARTIAL: Manhattan, Brooklyn, Queens, Staten Island only; Bronx not recovered. Original source PDFs provide address and status fields, no block/lot. Bronx URL linked by archived source page, but no successful capture found on either official historical domain."
  },
  {
    "year": 2005,
    "sheetId": "1uuse6BaILGefT--2ILue5fwGTX75KcvI62Qf8NzPhrA",
    "allTab": 1296060468,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "All five borough tabs; source author notes likely incomplete",
    "rows": 40416,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2005%20DHCR.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2005%20DHCR.xlsx",
        "format": "XLSX"
      }
    ],
    "note": "Possibly incomplete",
    "noteDetail": "All five borough tabs; source author notes likely incomplete. Original workbook lacks block/lot columns. Do not compare source count as representative of NYC stabilized housing stock."
  },
  {
    "year": 2002,
    "sheetId": "1jfZYBSYdKi0vueh_EyFCY3Cryzr-_HHviT9WxakUhn4",
    "allTab": 1353256189,
    "origin": "HCR / FOIL",
    "originDetail": "NYS DHCR original spreadsheet (via Chris Henrick’s 2014 FOIL request)",
    "coverage": "Citywide address list; 273 ZIP 10463 addresses have unresolved borough, no historical BLOCK/LOT or CITY columns",
    "rows": 43213,
    "sourcePage": "https://github.com/clhenrick/dhcr-rent-stabilized-data/blob/master/xlsx/2002%20DHCR.xlsx",
    "sourceFiles": [
      {
        "label": "Original workbook",
        "url": "https://raw.githubusercontent.com/clhenrick/dhcr-rent-stabilized-data/master/xlsx/2002%20DHCR.xlsx",
        "format": "XLSX"
      }
    ],
    "note": "No BBL",
    "noteDetail": "Citywide address list; 273 ZIP 10463 addresses have unresolved borough, no historical BLOCK/LOT or CITY columns. Headerless spreadsheet preserved; status columns inferred by their values. Borough inferred only from unique historical source ZIP evidence. No historical BBLs inferred."
  },
];

// The immutable ZIP contains exactly the editions listed here, plus source provenance.
// Replace both its URL and the year list when adding a new registration edition.
export const RENT_STABILIZED_ARCHIVE = {
  url: 'https://drive.google.com/uc?export=download&id=1kjVHzmhdh-iFa48IN1ctWXCrEVmfYSOV',
  years: [2025,2024,2023,2022,2021,2020,2019,2018,2017,2016,2015,2014,2013,2012,2011,2010,2009,2007,2005,2002],
  sha256: 'd24aa15c48284093ba75547cb9c1b9645d3f1eaa9d577ee06aefb11c1ad23139',
} as const;

export function registrationLinks(edition: Registration) {
  const sheet = `https://docs.google.com/spreadsheets/d/${edition.sheetId}`;
  return {
    sheet: `${sheet}/edit#gid=${edition.allTab}`,
    csv: `${sheet}/export?format=csv&gid=${edition.allTab}`,
    source: edition.sourcePage,
  };
}

export function missingRegistrationYears(editions: readonly Pick<Registration, 'year'>[]): number[] {
  if (!editions.length) return [];
  const years = new Set(editions.map(edition => edition.year));
  const missing = [];
  for (let year = Math.max(...years) - 1; year > Math.min(...years); year--) {
    if (!years.has(year)) missing.push(year);
  }
  return missing;
}
