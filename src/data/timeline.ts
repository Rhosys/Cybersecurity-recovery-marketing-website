import { site, type Lang } from '../config/site';

export interface Stop {
  /** "T+00:30" or a word for the open-ended last stop. */
  time: string;
  /** Short line for the departure board. */
  board?: string;
  who?: string;
  title: string;
  body: string;
  out: string;
}

const hhmm = (totalMinutes: number) =>
  `T+${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;

const call = hhmm(site.promises.responseMinutes);

/** The recovery timetable. Times are targets; PRODUCT.md lists what is binding. */
export const timeline: Record<Lang, Stop[]> = {
  de: [
    {
      time: 'T+00:00',
      board: 'Fallnummer sofort, Antwort per E-Mail',
      who: 'Desk',
      title: 'Meldung',
      body: 'Sie schreiben uns über das Formular oder per E-Mail. Sie erhalten sofort eine Fallnummer, das Team ist im selben Moment alarmiert und antwortet Ihnen sofort per E-Mail, mit den Verhaltensregeln für die erste Stunde.',
      out: 'Fallnummer, Checkliste für die erste Stunde',
    },
    {
      time: call,
      board: 'Ein Responder ruft Sie an',
      who: 'Responder',
      title: 'Triage am Telefon',
      body: 'Ein Responder, kein Callcenter, klärt mit Ihnen: Was läuft noch? Was ist betroffen? Was darf niemand anfassen? Ab diesem Moment haben Sie eine feste Ansprechperson.',
      out: 'Sofortmassnahmen, feste Ansprechperson',
    },
    {
      time: 'T+02:00',
      board: 'Eindämmung: Zugänge gesperrt, Ausbreitung gestoppt',
      who: 'Responder, remote',
      title: 'Eindämmung',
      body: 'Kompromittierte Konten sperren, Fernzugänge schliessen, Systeme isolieren, ohne Beweise zu zerstören. Protokolle und Datenträger werden gerichtsverwertbar gesichert, für Versicherung und Behörden.',
      out: 'Ausbreitung gestoppt, Beweise gesichert',
    },
    {
      time: 'T+24:00',
      board: 'Schriftlicher Wiederherstellungsplan, Meldungen vorbereitet',
      who: 'Team',
      title: 'Wiederherstellungsplan',
      body: 'Reihenfolge nach Geschäftswert, nicht nach IT-Logik: Was muss zuerst laufen, damit Sie liefern, fakturieren und Löhne zahlen können? Meldungen an BACS, EDÖB oder FINMA bereiten wir mit Ihnen vor.',
      out: 'Plan, Meldeentwürfe, Erstbericht für die Versicherung',
    },
    {
      time: 'T+72:00',
      board: 'Wiederaufbau in Wellen, täglicher Lagebericht',
      who: 'Team',
      title: 'Wiederaufbau',
      body: 'Wiederherstellung auf geprüft sauberer Basis: zuerst Identitäten wie Active Directory oder Entra ID, dann Kernsysteme, dann der Rest. Jeden Tag ein Lagebericht für Geschäftsleitung und Versicherung.',
      out: 'Täglicher Lagebericht',
    },
    {
      time: 'Danach',
      title: 'Härtung und Abschluss',
      body: 'Wir schliessen die Lücke, über die der Angriff kam, und übergeben einen Abschlussbericht, den Verwaltungsrat, Versicherung und Revision verstehen.',
      out: 'Abschlussbericht, Massnahmenliste',
    },
  ],
  en: [
    {
      time: 'T+00:00',
      board: 'Case number at once, reply by email',
      who: 'Desk',
      title: 'Report',
      body: 'You write to us through the form or by email. You get a case number at once, the team is alerted at the same moment and replies to you by email immediately, with the rules for the first hour.',
      out: 'Case number, first-hour checklist',
    },
    {
      time: call,
      board: 'A responder calls you',
      who: 'responder',
      title: 'Triage by phone',
      body: 'A responder, not a call centre, works out with you: what is still running? What is affected? What must nobody touch? From this moment you have one named contact.',
      out: 'Immediate measures, one named contact',
    },
    {
      time: 'T+02:00',
      board: 'Containment: access locked, spread stopped',
      who: 'responder, remote',
      title: 'Containment',
      body: 'Lock compromised accounts, close remote access, isolate systems without destroying evidence. Logs and disks are preserved to evidentiary standard, for insurers and authorities.',
      out: 'Spread stopped, evidence preserved',
    },
    {
      time: 'T+24:00',
      board: 'Written recovery plan, reports prepared',
      who: 'team',
      title: 'Recovery plan',
      body: 'Ordered by business value, not IT logic: what must run first so you can deliver, invoice and pay salaries? We prepare notifications to the BACS, FDPIC or FINMA with you.',
      out: 'Plan, draft notifications, first report for the insurer',
    },
    {
      time: 'T+72:00',
      board: 'Rebuild in waves, daily status report',
      who: 'team',
      title: 'Rebuild',
      body: 'Recovery on a verified-clean base: identity first, such as Active Directory or Entra ID, then core systems, then the rest. A status report every day for management and the insurer.',
      out: 'Daily status report',
    },
    {
      time: 'After',
      title: 'Hardening and close-out',
      body: 'We close the gap the attack came through and hand over a final report your board, insurer and auditors can follow.',
      out: 'Final report, list of measures',
    },
  ],
};
