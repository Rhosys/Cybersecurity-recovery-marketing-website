/**
 * Every figure on the site, with the document it was verified against.
 * Do not add a number here without a source that states it verbatim.
 */
export interface Source {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
}

export const sources = {
  ncsc2021: {
    id: 'ncsc2021',
    title: 'Halbjahresbericht 2021/II',
    publisher: 'Nationales Zentrum für Cybersicherheit (NCSC)',
    date: '2022-05-05',
    url: 'https://www.newsd.admin.ch/newsd/message/attachments/71409.pdf',
  },
  ncsc2022: {
    id: 'ncsc2022',
    title: 'Halbjahresbericht 2022/II',
    publisher: 'Nationales Zentrum für Cybersicherheit (NCSC)',
    date: '2023-05-11',
    url: 'https://www.newsd.admin.ch/newsd/message/attachments/78227.pdf',
  },
  bacs2023: {
    id: 'bacs2023',
    title: 'Halbjahresbericht 2023/II',
    publisher: 'Bundesamt für Cybersicherheit (BACS)',
    date: '2024-05-06',
    url: 'https://www.newsd.admin.ch/newsd/message/attachments/87433.pdf',
  },
  bacs2024: {
    id: 'bacs2024',
    title: 'CEO-Fraud und betrügerische Gewinnspiele nehmen zu (BACS Halbjahresbericht 2024/II)',
    publisher: 'Netzwoche',
    date: '2025-05-06',
    url: 'https://www.netzwoche.ch/news/2025-05-06/ceo-fraud-und-betruegerische-gewinnspiele-nehmen-zu',
  },
  bacs2025: {
    id: 'bacs2025',
    title: 'BACS hat 2025 über 18 Millionen Franken ausgegeben',
    publisher: 'Netzwoche',
    date: '2026-02-17',
    url: 'https://www.netzwoche.ch/news/2026-02-17/bacs-hat-2025-ueber-18-millionen-franken-ausgegeben',
  },
  bacsDuty: {
    id: 'bacsDuty',
    title: 'Meldepflicht für Cyberangriffe auf kritische Infrastrukturen',
    publisher: 'Bundesamt für Cybersicherheit (BACS)',
    date: '2025-04-01',
    url: 'https://www.bacs.admin.ch/de/meldepflicht',
  },
  vulncheck2026: {
    id: 'vulncheck2026',
    title: 'State of Exploitation 2026',
    publisher: 'VulnCheck',
    date: '2026',
    url: 'https://www.vulncheck.com/blog/state-of-exploitation-2026',
  },
} as const satisfies Record<string, Source>;

/** Voluntary reports of cyber incidents received by NCSC/BACS per year. */
export const reportsPerYear = [
  { year: 2020, value: 10_833, source: sources.ncsc2021 },
  { year: 2021, value: 21_714, source: sources.ncsc2021 },
  { year: 2022, value: 34_527, source: sources.ncsc2022 },
  { year: 2023, value: 49_380, source: sources.bacs2023 },
  { year: 2024, value: 62_954, source: sources.bacs2024 },
  { year: 2025, value: 64_733, source: sources.bacs2025 },
] as const;

/** Mandatory reports from critical-infrastructure operators in 2025 (duty since 1 April 2025). */
export const mandatoryReports2025 = { value: 222, source: sources.bacs2025 };

/** Share of 2025 known-exploited vulnerabilities exploited on or before CVE publication. */
export const exploitedBeforeDisclosure = { share: 29, exact: 28.96, of: 884, year: 2025, source: sources.vulncheck2026 };

export const growthFactor = Math.round(reportsPerYear[reportsPerYear.length - 1].value / reportsPerYear[0].value);
