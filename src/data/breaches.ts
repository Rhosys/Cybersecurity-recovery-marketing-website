import type { Lang } from '../config/site';

/**
 * Reported incidents shown on the vulnerabilities page, newest first, next to
 * the advisories (disclosures). Only what touches our domain goes in: an
 * incident type we handle, in Switzerland or the DACH region, or an attack
 * method that defines the field (deepfake fraud). Every source was fetched
 * and checked to contain the facts stated here.
 */
export type Topic = 'ransomware' | 'supply-chain' | 'bec' | 'ai' | 'insider' | 'unclear' | 'backup' | 'identity' | 'perimeter';

export interface Breach {
  /** YYYY-MM-DD, or YYYY-MM when the source gives only the month. */
  date: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  topics: Topic[];
  sources: { publisher: string; title: string; url: string }[];
}

export const topics: Record<Topic, Record<Lang, string>> = {
  ransomware: { de: 'Ransomware', en: 'Ransomware' },
  'supply-chain': { de: 'Lieferkette', en: 'Supply chain' },
  bec: { de: 'Business E-Mail Compromise', en: 'Business email compromise' },
  ai: { de: 'KI-Angriff', en: 'AI attack' },
  insider: { de: 'Innentäter', en: 'Insider' },
  unclear: { de: 'Kompromittierung', en: 'Compromise' },
  backup: { de: 'Backups', en: 'Backups' },
  identity: { de: 'Identitäten', en: 'Identity' },
  perimeter: { de: 'Fernzugang', en: 'Remote access' },
};

export const breaches: Breach[] = [
  {
    date: '2026-07-23',
    title: {
      de: 'BravoX veröffentlicht Daten einer Waadtländer Treuhandfirma',
      en: 'BravoX publishes data of a Vaud fiduciary firm',
    },
    summary: {
      de: 'Die Ransomware-Gruppe beanspruchte am 7. Juli den Angriff auf eine Treuhandfirma und stellte nach Ablauf des Ultimatums rund 222 GB ins Darkweb, mit Daten zu Unternehmen, Einzelpersonen und 15 Gemeinden.',
      en: 'The ransomware group claimed the attack on a fiduciary firm on 7 July and, after the deadline passed, put about 222 GB on the dark web, with data on companies, individuals and 15 municipalities.',
    },
    topics: ['ransomware', 'supply-chain'],
    sources: [{ publisher: 'inside-it.ch', title: 'Cyberangriff legt Westschweizer Behördendaten offen', url: 'https://www.inside-it.ch/cyberangriff-legt-westschweizer-behoerdendaten-offen-20260723' }],
  },
  {
    date: '2025-06-30',
    title: {
      de: 'Ransomware bei der Stiftung Radix: auch Daten der Bundesverwaltung',
      en: 'Ransomware at the Radix foundation: Federal Administration data affected',
    },
    summary: {
      de: 'Angreifer stahlen und verschlüsselten Daten der Gesundheitsförderungs-Stiftung und veröffentlichten sie im Darkweb. Zu den Kunden von Radix gehören mehrere Bundesämter.',
      en: 'Attackers stole and encrypted data of the health-promotion foundation and published it on the dark web. Radix’s customers include several federal offices.',
    },
    topics: ['ransomware', 'supply-chain'],
    sources: [
      { publisher: 'BACS', title: 'Cyberattack on Radix: Federal Administration data also affected', url: 'https://www.bacs.admin.ch/en/25-radix-en' },
      { publisher: 'Netzwoche', title: 'Update: Hacker stellen Daten der Stiftung Radix ins Darknet', url: 'https://www.netzwoche.ch/news/2025-07-01/update-hacker-stellen-daten-der-stiftung-radix-ins-darknet' },
    ],
  },
  {
    date: '2024-05-16',
    title: {
      de: 'Deepfake-Videokonferenz: Arup verliert rund 25 Millionen US-Dollar',
      en: 'Deepfake video conference: Arup loses about USD 25 million',
    },
    summary: {
      de: 'Ein Mitarbeiter in Hongkong überwies das Geld nach einem Videocall, in dem Finanzchef und Kollegen gefälscht waren. Der Fall zeigt, wie KI den CEO-Betrug verändert.',
      en: 'An employee in Hong Kong transferred the money after a video call in which the CFO and colleagues were fake. The case shows how AI changes CEO fraud.',
    },
    topics: ['ai', 'bec'],
    sources: [{ publisher: 'CNN', title: 'Arup revealed as victim of $25 million deepfake scam involving Hong Kong employee', url: 'https://edition.cnn.com/2024/05/16/tech/arup-deepfake-scam-loss-hong-kong-intl-hnk/index.html' }],
  },
  {
    date: '2023-11-14',
    title: {
      de: 'Ransomware bei Concevis: ältere Daten der Bundesverwaltung betroffen',
      en: 'Ransomware at Concevis: older Federal Administration data affected',
    },
    summary: {
      de: 'Der Softwareanbieter für Verwaltungen, Finanzsektor und Industrie wurde Opfer eines Ransomware-Angriffs; alle Server wurden verschlüsselt, Daten gestohlen.',
      en: 'The software provider to public administrations, the financial sector and industry was hit by ransomware; all servers were encrypted and data stolen.',
    },
    topics: ['ransomware', 'supply-chain'],
    sources: [
      { publisher: 'BACS', title: 'Federal Administration also impacted by Concevis hack', url: 'https://www.bacs.admin.ch/en/23concevis-en' },
      { publisher: 'EDÖB', title: 'Completion of an informal preliminary enquiry due to indications of data protection violations', url: 'https://www.edoeb.admin.ch/en/completion-informal-preliminary-enquiry-due-to-indications-of-data-protection-violations' },
    ],
  },
  {
    date: '2023-05',
    title: {
      de: 'Ransomware-Gruppe Play bei Xplain: 146’623 Dateien veröffentlicht',
      en: 'Play ransomware at Xplain: 146,623 files published',
    },
    summary: {
      de: 'Ende Mai 2023 griff Play den IT-Dienstleister mehrerer Bundesstellen und Kantone an («Double Extortion»). Veröffentlicht wurden 431 GB. Der EDÖB stellte später Fehler bei Bund und Xplain fest.',
      en: 'At the end of May 2023, Play attacked the IT provider to several federal offices and cantons (double extortion). 431 GB were published. The FDPIC later found failings at both the federal government and Xplain.',
    },
    topics: ['ransomware', 'supply-chain'],
    sources: [
      { publisher: 'BACS', title: 'Bericht zu den Datenanalysen nach dem Cyberangriff auf die Firma Xplain', url: 'https://www.newsd.admin.ch/newsd/message/attachments/86525.pdf' },
      { publisher: 'SRF', title: 'Datenschützer sieht nach Hackerangriff Fehler bei Bund und Xplain', url: 'https://www.srf.ch/news/schweiz/nach-datenklau-bei-xplain-datenschuetzer-sieht-nach-hackerangriff-fehler-bei-bund-und-xplain' },
    ],
  },
];
