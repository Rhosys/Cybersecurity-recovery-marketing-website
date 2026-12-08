import type { Lang } from '../config/site';

export interface IncidentCopy {
  slug: string;
  name: string;
  /** One line for tables and meta descriptions. */
  short: string;
  title: string;
  lead: string;
  firstSign: string;
  firstMove: string;
  signs: string[];
  now: string[];
  dont: string[];
  recovery: { title: string; body: string }[];
  insurer: string[];
  faq: { q: string; a: string }[];
}

export type IncidentId = 'bec' | 'ransomware' | 'supply-chain' | 'insider' | 'unclear';

export type Incident = { id: IncidentId; code: string } & Record<Lang, IncidentCopy>;

/**
 * The five incident types, in the order a Swiss SME is most likely to meet
 * them. Public taxonomy; see PRODUCT.md for why nothing is quoted from the
 * conference slide that prompted the selection.
 */
export const incidents: Incident[] = [
  {
    id: 'bec',
    code: 'BEC',
    de: {
      slug: 'business-email-compromise',
      name: 'Business E-Mail Compromise',
      short: 'Übernommene Postfächer, gefälschte Zahlungsanweisungen, umgeleitete Rechnungen.',
      title: 'Business E-Mail Compromise: Wenn Ihr Postfach für den Angreifer arbeitet',
      lead: 'Ein Angreifer übernimmt ein Postfach oder gibt sich glaubwürdig als Geschäftspartner aus. Das Ziel ist fast immer Geld: eine geänderte IBAN, eine dringende Zahlung, eine umgeleitete Rechnung. Es ist mehr als Phishing. Oft liest der Angreifer seit Wochen mit.',
      firstSign: 'Ein Lieferant fragt nach einer Zahlung, die nie ankam. Im Postfach stehen Regeln, die niemand angelegt hat.',
      firstMove: 'Bank sofort anrufen und die Zahlung zurückrufen lassen. Dann Passwort ändern und alle Sitzungen beenden.',
      signs: [
        'Kunden oder Lieferanten erhalten in Ihrem Namen E-Mails mit geänderter Bankverbindung.',
        'Unbekannte Posteingangsregeln: Weiterleitung nach extern, automatisches Verschieben ins Archiv.',
        'Anmeldungen aus ungewohnten Ländern oder zu ungewohnten Zeiten im Anmeldeprotokoll.',
        'Neue MFA-Methoden oder App-Berechtigungen, die niemand eingerichtet hat.',
      ],
      now: [
        'Bei einer Fehlüberweisung: sofort die Bank anrufen, nicht mailen. Je früher der Rückruf, desto besser die Chance.',
        'Passwort des Kontos ändern, alle aktiven Sitzungen beenden, MFA-Methoden prüfen.',
        'Weiterleitungen, Posteingangsregeln und App-Berechtigungen dokumentieren (Screenshot), dann entfernen.',
        'Betroffene Geschäftspartner über einen zweiten Kanal warnen: telefonisch, nicht per E-Mail.',
        'Anzeige bei der Kantonspolizei erstatten. Die Bank verlangt sie oft.',
      ],
      dont: [
        'Das Postfach nicht löschen und nicht aufräumen. Die Protokolle zeigen, was der Angreifer gelesen hat.',
        'Nicht über das betroffene Postfach mit uns oder der Bank kommunizieren.',
        'Nicht annehmen, es sei nur ein Konto betroffen.',
      ],
      recovery: [
        { title: 'Ausmass klären', body: 'Wir werten Anmelde- und Audit-Protokolle aus, etwa das Unified Audit Log von Microsoft 365: seit wann, welche Postfächer, welche Daten gelesen oder exportiert wurden.' },
        { title: 'Zugang schliessen', body: 'Alle Sitzungen und Tokens widerrufen, schädliche App-Berechtigungen entfernen, MFA auf phishing-resistente Verfahren umstellen.' },
        { title: 'Datenabfluss bewerten', body: 'Sind Personendaten betroffen, prüfen wir mit Ihnen die Meldung an den EDÖB nach Art. 24 DSG und die Information der Betroffenen.' },
        { title: 'Wiederholung verhindern', body: 'Rückrufpflicht bei jeder IBAN-Änderung, Hinweis bei externen Absendern, Überwachung von Weiterleitungsregeln.' },
      ],
      insurer: [
        'Zeitpunkt und Betrag jeder betroffenen Zahlung, Korrespondenz mit der Bank',
        'Polizeiliche Anzeige mit Aktenzeichen',
        'Zeitachse des Zugriffs aus den Anmeldeprotokollen',
      ],
      faq: [
        { q: 'Bekommen wir das Geld zurück?', a: 'Manchmal. Entscheidend ist die Zeit: Wird die Bank innert Stunden informiert, kann sie die Zahlung oft noch stoppen oder beim Empfängerinstitut sperren lassen. Nach Tagen sinkt die Chance deutlich.' },
        { q: 'Ist ein BEC-Vorfall meldepflichtig?', a: 'Wenn Personendaten in falsche Hände geraten sind und daraus ein hohes Risiko für die Betroffenen entsteht: ja, an den EDÖB, so rasch als möglich. Betreiber kritischer Infrastrukturen melden Cyberangriffe zudem innert 24 Stunden dem BACS.' },
        { q: 'Zahlt die Cyberversicherung?', a: 'Das hängt von Ihrer Police ab; Zahlungsbetrug ist nicht überall gedeckt. Melden Sie den Vorfall trotzdem sofort Ihrer Versicherung, sonst gefährden Sie die Deckung.' },
      ],
    },
    en: {
      slug: 'business-email-compromise',
      name: 'Business email compromise',
      short: 'Taken-over mailboxes, forged payment instructions, redirected invoices.',
      title: 'Business email compromise: when your mailbox works for the attacker',
      lead: 'An attacker takes over a mailbox or convincingly poses as a business partner. The goal is almost always money: a changed IBAN, an urgent payment, a redirected invoice. It is more than phishing. Often the attacker has been reading along for weeks.',
      firstSign: 'A supplier asks about a payment that never arrived. The mailbox has rules nobody created.',
      firstMove: 'Call the bank immediately to recall the payment. Then change the password and end all sessions.',
      signs: [
        'Customers or suppliers receive emails in your name with changed bank details.',
        'Unknown inbox rules: forwarding to external addresses, automatic moves to the archive.',
        'Sign-ins from unusual countries or at unusual times in the sign-in log.',
        'New MFA methods or app permissions that nobody set up.',
      ],
      now: [
        'If money was sent: call your bank now, do not email. The earlier the recall, the better the odds.',
        'Change the account password, end all active sessions, review MFA methods.',
        'Document forwarding, inbox rules and app permissions (screenshot), then remove them.',
        'Warn affected business partners through a second channel: by phone, not email.',
        'File a report with the cantonal police. Banks often require it.',
      ],
      dont: [
        'Do not delete or clean up the mailbox. The logs show what the attacker read.',
        'Do not communicate with us or your bank through the affected mailbox.',
        'Do not assume only one account is affected.',
      ],
      recovery: [
        { title: 'Establish the scope', body: 'We analyse sign-in and audit logs, such as the Microsoft 365 Unified Audit Log: since when, which mailboxes, what was read or exported.' },
        { title: 'Close the access', body: 'Revoke all sessions and tokens, remove malicious app permissions, move MFA to phishing-resistant methods.' },
        { title: 'Assess data loss', body: 'If personal data is involved, we work with you on notifying the FDPIC under Art. 24 FADP (or your GDPR authority) and informing those affected.' },
        { title: 'Prevent a repeat', body: 'Mandatory call-back on any IBAN change, external-sender banners, monitoring of forwarding rules.' },
      ],
      insurer: [
        'Time and amount of every affected payment, correspondence with the bank',
        'Police report with reference number',
        'Access timeline from the sign-in logs',
      ],
      faq: [
        { q: 'Will we get the money back?', a: 'Sometimes. Time decides: if the bank is told within hours, it can often stop the payment or have it frozen at the receiving bank. After days, the odds drop sharply.' },
        { q: 'Is a BEC incident reportable?', a: 'If personal data reached the wrong hands and that creates a high risk for the people concerned: yes, to the FDPIC as soon as possible (72 hours under the GDPR). Swiss critical-infrastructure operators also report cyberattacks to the BACS within 24 hours.' },
        { q: 'Will cyber insurance pay?', a: 'It depends on your policy; payment fraud is not always covered. Notify your insurer immediately anyway, or you put the cover at risk.' },
      ],
    },
  },
  {
    id: 'ransomware',
    code: 'RANSOM',
    de: {
      slug: 'ransomware',
      name: 'Ransomware',
      short: 'Verschlüsselte Systeme und Erpressung, meist nach vorherigem Datendiebstahl.',
      title: 'Ransomware: verschlüsselt, erpresst – und jetzt?',
      lead: 'Angreifer verschlüsseln Ihre Systeme und verlangen Lösegeld. Meist haben sie vorher Daten kopiert und drohen mit der Veröffentlichung. Die Verschlüsselung ist das Sichtbare. Entscheidend ist, wie weit der Angreifer im Netz ist und ob Ihre Sicherungen sauber sind.',
      firstSign: 'Dateien mit fremder Endung, eine Erpressernachricht, Server, die nicht mehr starten.',
      firstMove: 'Betroffene Systeme vom Netz trennen, nicht ausschalten. Backups sofort isolieren.',
      signs: [
        'Dateien lassen sich nicht öffnen und tragen eine neue, unbekannte Endung.',
        'Textdateien oder Hintergrundbilder mit einer Lösegeldforderung.',
        'Virenschutz deaktiviert, Schattenkopien gelöscht, Backup-Jobs schlagen fehl.',
        'Ungewöhnlich viel ausgehender Datenverkehr in den Tagen davor.',
      ],
      now: [
        'Betroffene Systeme vom Netz trennen: Kabel ziehen, WLAN aus. Nicht herunterfahren, der Arbeitsspeicher enthält Spuren.',
        'Backup-Systeme sofort vom Netz nehmen und Zugänge dazu sperren.',
        'VPN und Fernzugänge sperren, Administratorkonten zurücksetzen – von einem sauberen Gerät aus.',
        'Die Schadenhotline Ihrer Versicherung informieren, bevor Sie Dienstleister beauftragen. Viele Policen verlangen das.',
        'Notieren, wer wann was bemerkt und getan hat. Uhrzeit genügt.',
      ],
      dont: [
        'Nicht neu installieren oder zurücksetzen, bevor die Beweise gesichert sind.',
        'Keinen Kontakt mit den Erpressern und keine Zahlung ohne Fachleute und Versicherung.',
        'Keine Backups zurückspielen, solange unklar ist, seit wann der Angreifer im Netz ist.',
      ],
      recovery: [
        { title: 'Eindämmen und sichern', body: 'Ausbreitung stoppen, Arbeitsspeicher und Datenträger forensisch sichern, Zeitachse beginnen. Die Beweise für Versicherung und Polizei bleiben erhalten.' },
        { title: 'Saubere Basis finden', body: 'Wir prüfen die Sicherungen auf Manipulation und bestimmen den letzten sauberen Stand. Ohne diesen Schritt holen Sie den Angreifer mit zurück.' },
        { title: 'Identität zuerst', body: 'Active Directory oder Entra ID wird bereinigt oder neu aufgebaut; alle privilegierten Konten, Schlüssel und Zertifikate werden ersetzt.' },
        { title: 'In Wellen zurück', body: 'Systeme in der Reihenfolge ihres Geschäftswerts: Was Sie brauchen, um zu liefern, zu fakturieren und Löhne zu zahlen, kommt zuerst.' },
      ],
      insurer: [
        'Zeitpunkt der Entdeckung und erste Massnahmen',
        'Forensische Sicherung mit lückenloser Beweiskette',
        'Betroffene Systeme und Ausfallzeiten pro Geschäftsprozess',
      ],
      faq: [
        { q: 'Sollen wir das Lösegeld zahlen?', a: 'Das BACS rät davon ab. Eine Zahlung garantiert weder funktionierende Schlüssel noch die Löschung gestohlener Daten und finanziert den nächsten Angriff. Die Entscheidung liegt bei der Geschäftsleitung, mit Versicherung und Fachleuten am Tisch. Wir sorgen dafür, dass sie nicht unter Zeitdruck fallen muss.' },
        { q: 'Wie lange dauert die Wiederherstellung?', a: 'Das hängt von der sauberen Basis ab. Mit geprüften Offline-Sicherungen geht es deutlich schneller, ohne müssen Systeme neu aufgebaut werden. Innert 24 Stunden erhalten Sie von uns einen schriftlichen Plan mit realistischer Reihenfolge.' },
        { q: 'Müssen wir den Angriff melden?', a: 'Betreiber kritischer Infrastrukturen innert 24 Stunden dem BACS. Sind Personendaten betroffen, dem EDÖB. FINMA-Beaufsichtigte der FINMA. Wir bereiten die Meldungen mit Ihnen vor.' },
      ],
    },
    en: {
      slug: 'ransomware',
      name: 'Ransomware',
      short: 'Encrypted systems and extortion, usually after data theft.',
      title: 'Ransomware: encrypted, extorted – what now?',
      lead: 'Attackers encrypt your systems and demand a ransom. Usually they copied data first and threaten to publish it. The encryption is what you see. What decides the outcome is how far the attacker got into the network and whether your backups are clean.',
      firstSign: 'Files with a strange extension, a ransom note, servers that no longer start.',
      firstMove: 'Disconnect affected systems from the network, do not power them off. Isolate backups now.',
      signs: [
        'Files will not open and carry a new, unknown extension.',
        'Text files or wallpapers with a ransom demand.',
        'Antivirus disabled, shadow copies deleted, backup jobs failing.',
        'Unusually high outbound traffic in the days before.',
      ],
      now: [
        'Disconnect affected systems: pull the cable, switch off Wi-Fi. Do not shut down, memory holds evidence.',
        'Take backup systems offline immediately and lock access to them.',
        'Disable VPN and remote access, reset administrator accounts – from a clean device.',
        'Call your insurer’s claims hotline before engaging vendors. Many policies require it.',
        'Write down who noticed and did what, and when. The time is enough.',
      ],
      dont: [
        'Do not reinstall or reset anything before evidence is secured.',
        'Do not contact the extortionists or pay without specialists and your insurer.',
        'Do not restore backups while it is unclear how long the attacker has been inside.',
      ],
      recovery: [
        { title: 'Contain and preserve', body: 'Stop the spread, forensically image memory and disks, start the timeline. Evidence for insurer and police is preserved.' },
        { title: 'Find a clean base', body: 'We check backups for tampering and determine the last clean state. Skip this step and you restore the attacker too.' },
        { title: 'Identity first', body: 'Active Directory or Entra ID is cleaned or rebuilt; every privileged account, key and certificate is replaced.' },
        { title: 'Back in waves', body: 'Systems in order of business value: what you need to deliver, invoice and run payroll comes first.' },
      ],
      insurer: [
        'Time of discovery and first measures',
        'Forensic images with an unbroken chain of custody',
        'Affected systems and downtime per business process',
      ],
      faq: [
        { q: 'Should we pay the ransom?', a: 'The Swiss BACS advises against it. Paying guarantees neither working keys nor deletion of stolen data, and it funds the next attack. The decision belongs to management, with insurer and specialists at the table. We make sure it is not taken under time pressure.' },
        { q: 'How long does recovery take?', a: 'It depends on the clean base. Verified offline backups make it much faster; without them, systems must be rebuilt. Within 24 hours you get a written plan from us with a realistic sequence.' },
        { q: 'Do we have to report it?', a: 'Swiss critical-infrastructure operators: to the BACS within 24 hours. If personal data is affected: to the FDPIC (or within 72 hours to your GDPR authority). FINMA-supervised institutions: to FINMA. We prepare the reports with you.' },
      ],
    },
  },
  {
    id: 'supply-chain',
    code: 'SUPPLY',
    de: {
      slug: 'lieferkettenangriff',
      name: 'Lieferkettenangriff',
      short: 'Der Angriff kommt über einen Dienstleister, ein Update oder eine Software-Bibliothek.',
      title: 'Lieferkettenangriff: wenn der Angriff über einen Partner kommt',
      lead: 'Angreifer kompromittieren nicht Sie direkt, sondern jemanden, dem Sie vertrauen: Ihren IT-Dienstleister, ein Software-Update, eine Bibliothek in Ihrer eigenen Software. Ein einziger Zugang öffnet so viele Kunden auf einmal. Entsprechend schnell müssen Sie handeln, auch wenn Sie «nur» indirekt betroffen sind.',
      firstSign: 'Ihr Dienstleister meldet einen Vorfall, oder ein vertrautes Werkzeug verhält sich plötzlich anders.',
      firstMove: 'Zugänge des Dienstleisters sperren, Schlüssel und Tokens für Integrationen erneuern.',
      signs: [
        'Ein Lieferant, Hoster oder Software-Anbieter meldet eine Kompromittierung.',
        'Fernwartungswerkzeuge verbinden sich zu ungewohnten Zeiten.',
        'Ein Update installiert Komponenten, die nicht dazugehören, oder baut Verbindungen zu unbekannten Zielen auf.',
        'In Ihrer Software tauchen Abhängigkeiten in Versionen auf, die niemand freigegeben hat.',
      ],
      now: [
        'Fernzugänge und Konten des betroffenen Dienstleisters vorübergehend sperren.',
        'API-Schlüssel, Tokens und Passwörter erneuern, die der Dienstleister kannte oder verwaltete.',
        'Betroffene Software-Version identifizieren und ihre Verbreitung im eigenen Netz feststellen.',
        'Vom Dienstleister schriftlich anfordern: Zeitraum, Indikatoren, betroffene Kunden.',
      ],
      dont: [
        'Nicht auf die Entwarnung des Dienstleisters warten, bevor Sie eigene Zugänge prüfen.',
        'Die Software nicht einfach deinstallieren. Erst sichern, was sie getan hat.',
      ],
      recovery: [
        { title: 'Vertrauen kappen', body: 'Wir listen jede Verbindung zum Dienstleister auf – Konten, VPN, Fernwartung, API – und schliessen sie kontrolliert.' },
        { title: 'Betroffenheit belegen', body: 'Anhand der Indikatoren prüfen wir Ihre Systeme. Ergebnis ist eine klare Aussage: betroffen, nicht betroffen, oder in welchem Umfang.' },
        { title: 'Sauber wieder anbinden', body: 'Neue Zugänge mit minimalen Rechten, Protokollierung und zeitlich befristeter Freigabe.' },
      ],
      insurer: [
        'Mitteilung des Dienstleisters mit Datum',
        'Nachweis der eigenen Betroffenheit oder Nicht-Betroffenheit',
        'Vertragliche Grundlagen mit dem Dienstleister, für einen allfälligen Regress',
      ],
      faq: [
        { q: 'Wer haftet?', a: 'Das regeln Ihr Vertrag mit dem Dienstleister und Ihre Police. Wir liefern die technische Grundlage: was wann über welchen Zugang passiert ist.' },
        { q: 'Wir sind nur indirekt betroffen. Müssen wir handeln?', a: 'Ja. Prüfen Sie mindestens, welche Zugänge der Dienstleister hatte, und erneuern Sie die betroffenen Schlüssel. Ein belegter Nachweis der Nicht-Betroffenheit ist auch für Ihre Kunden und Ihre Versicherung wertvoll.' },
      ],
    },
    en: {
      slug: 'supply-chain-attack',
      name: 'Supply chain attack',
      short: 'The attack arrives through a service provider, an update or a software library.',
      title: 'Supply chain attack: when the attack comes through a partner',
      lead: 'Attackers do not compromise you directly, but someone you trust: your IT provider, a software update, a library in your own software. A single foothold opens many customers at once. You have to act fast, even if you are “only” indirectly affected.',
      firstSign: 'Your provider reports an incident, or a trusted tool suddenly behaves differently.',
      firstMove: 'Suspend the provider’s access, rotate keys and tokens for integrations.',
      signs: [
        'A supplier, host or software vendor reports a compromise.',
        'Remote-maintenance tools connect at unusual times.',
        'An update installs components that do not belong, or connects to unknown destinations.',
        'Dependencies appear in your software in versions nobody approved.',
      ],
      now: [
        'Temporarily suspend the affected provider’s remote access and accounts.',
        'Rotate API keys, tokens and passwords the provider knew or managed.',
        'Identify the affected software version and how far it spread in your network.',
        'Ask the provider in writing for: time window, indicators, affected customers.',
      ],
      dont: [
        'Do not wait for the provider’s all-clear before checking your own access paths.',
        'Do not simply uninstall the software. Preserve what it did first.',
      ],
      recovery: [
        { title: 'Cut the trust', body: 'We list every connection to the provider – accounts, VPN, remote maintenance, API – and close them in a controlled way.' },
        { title: 'Prove exposure', body: 'We check your systems against the indicators. The result is a clear statement: affected, not affected, or to what extent.' },
        { title: 'Reconnect cleanly', body: 'New access with least privilege, logging and time-limited approval.' },
      ],
      insurer: [
        'The provider’s notification with date',
        'Evidence of your own exposure or non-exposure',
        'Contracts with the provider, for any recourse claim',
      ],
      faq: [
        { q: 'Who is liable?', a: 'Your contract with the provider and your policy decide that. We deliver the technical basis: what happened, when, through which access.' },
        { q: 'We are only indirectly affected. Do we need to act?', a: 'Yes. At minimum, check what access the provider had and rotate the affected keys. Documented proof of non-exposure is valuable to your customers and your insurer too.' },
      ],
    },
  },
  {
    id: 'insider',
    code: 'INSIDER',
    de: {
      slug: 'innentaeter',
      name: 'Innentäter',
      short: 'Mitarbeitende oder Ehemalige mit gültigem Zugang. Oft unterschätzt.',
      title: 'Innentäter: wenn der Zugang legitim ist, der Zweck nicht',
      lead: 'Bei Innentätern ist der Zugang echt: Mitarbeitende, Ehemalige, Partner. Viele technische Schutzmassnahmen greifen deshalb nicht, und die Fälle werden spät erkannt. Sie verlangen Diskretion, saubere Beweise und enge Abstimmung mit Personal- und Rechtsabteilung.',
      firstSign: 'Ungewöhnliche Downloads, Zugriffe ausserhalb der Arbeitszeit, eigene Daten bei einem Mitbewerber.',
      firstMove: 'Zugänge diskret einschränken und Beweise sichern, bevor jemand gewarnt wird.',
      signs: [
        'Grosse Downloads oder Exporte kurz vor einer Kündigung oder einem Stellenwechsel.',
        'Zugriffe auf Bereiche, die für die Rolle nicht nötig sind.',
        'Weiterleitungen an private E-Mail-Adressen, private Cloud-Speicher, USB-Datenträger.',
        'Kundendaten oder Offerten tauchen bei einem Mitbewerber auf.',
      ],
      now: [
        'Kreis der Eingeweihten klein halten: Geschäftsleitung, Personal, Recht.',
        'Protokolle sichern, bevor sie rotieren: E-Mail, Dateiserver, Cloud, VPN.',
        'Zugänge einschränken, ohne die Person vorzeitig zu alarmieren – soweit rechtlich zulässig.',
      ],
      dont: [
        'Die Person nicht konfrontieren, bevor die Beweise gesichert sind.',
        'Geräte nicht selbst durchsuchen. Das gefährdet die Verwertbarkeit und kann Arbeits- und Datenschutzrecht verletzen.',
      ],
      recovery: [
        { title: 'Beweise verwertbar sichern', body: 'Forensische Sicherung mit Beweiskette, abgestimmt mit Ihrer Rechtsberatung, damit arbeits- und strafrechtliche Schritte möglich bleiben.' },
        { title: 'Ausmass bestimmen', body: 'Welche Daten, wohin, wann. Daraus folgen Meldepflichten und rechtliche Schritte.' },
        { title: 'Zugriffe neu ordnen', body: 'Rollen nach dem Prinzip der minimalen Rechte, Austrittsprozess mit sofortigem Entzug aller Zugänge.' },
      ],
      insurer: [
        'Zeitachse der Zugriffe und Datenbewegungen',
        'Gesicherte Protokolle mit Beweiskette',
        'Arbeitsrechtliche Massnahmen mit Datum',
      ],
      faq: [
        { q: 'Dürfen wir die E-Mails der Person auswerten?', a: 'In der Schweiz nur unter Beachtung von Arbeitsrecht (Art. 328b OR) und Datenschutz; private Inhalte sind besonders geschützt. Wir arbeiten deshalb mit Ihrer Rechtsberatung und dokumentieren jeden Schritt.' },
        { q: 'Ist das ein Fall für die Polizei?', a: 'Unbefugte Datenbeschaffung, unbefugtes Eindringen und Datenbeschädigung sind Straftatbestände (Art. 143, 143bis, 144bis StGB). Ob Sie Anzeige erstatten, entscheiden Sie mit Ihrer Rechtsberatung. Wir sichern die Beweise so, dass beides möglich bleibt.' },
      ],
    },
    en: {
      slug: 'insider-threat',
      name: 'Insider threat',
      short: 'Employees or former staff with valid access. Often underestimated.',
      title: 'Insider threat: when the access is legitimate and the purpose is not',
      lead: 'With insiders, the access is real: employees, former staff, partners. Many technical controls therefore do not trigger, and these cases are found late. They demand discretion, clean evidence and close coordination with HR and legal.',
      firstSign: 'Unusual downloads, access outside working hours, your data turning up at a competitor.',
      firstMove: 'Restrict access discreetly and preserve evidence before anyone is tipped off.',
      signs: [
        'Large downloads or exports shortly before a resignation or role change.',
        'Access to areas the role does not need.',
        'Forwarding to private email, private cloud storage, USB drives.',
        'Customer data or quotes appear at a competitor.',
      ],
      now: [
        'Keep the circle small: management, HR, legal.',
        'Preserve logs before they rotate: email, file servers, cloud, VPN.',
        'Restrict access without alerting the person prematurely – where legally permitted.',
      ],
      dont: [
        'Do not confront the person before evidence is secured.',
        'Do not search devices yourself. It endangers admissibility and can breach employment and data protection law.',
      ],
      recovery: [
        { title: 'Preserve admissible evidence', body: 'Forensic acquisition with chain of custody, coordinated with your counsel so that employment and criminal action remain possible.' },
        { title: 'Determine the scope', body: 'Which data, where to, when. Reporting duties and legal steps follow from that.' },
        { title: 'Reorder access', body: 'Roles on least privilege, an offboarding process that revokes all access immediately.' },
      ],
      insurer: [
        'Timeline of access and data movement',
        'Preserved logs with chain of custody',
        'Employment measures with dates',
      ],
      faq: [
        { q: 'May we review the person’s email?', a: 'In Switzerland only within employment law (Art. 328b CO) and data protection law; private content is specially protected. In the EU, stricter rules apply. We therefore work with your counsel and document every step.' },
        { q: 'Is this a police matter?', a: 'Unauthorised data acquisition, unauthorised access and data damage are criminal offences in Switzerland (Art. 143, 143bis, 144bis SCC). Whether to file is your decision with counsel. We preserve evidence so both options stay open.' },
      ],
    },
  },
  {
    id: 'unclear',
    code: 'UNKNOWN',
    de: {
      slug: 'kompromittierung-ohne-ziel',
      name: 'Kompromittierung ohne klares Ziel',
      short: 'Jemand ist im Netz, aber es gibt weder Erpressung noch sichtbaren Schaden.',
      title: 'Kompromittierung ohne klares Ziel: Jemand ist drin. Aber warum?',
      lead: 'Manchmal findet man einen Angreifer, ohne dass etwas passiert ist: keine Verschlüsselung, keine Forderung, kein Geldabfluss. Weil Angriffe zunehmend automatisiert ablaufen, werden Zugänge auf Vorrat gesammelt und weiterverkauft. Ruhig heisst nicht harmlos. Der Zugang wird später genutzt, von wem auch immer ihn kauft.',
      firstSign: 'Unbekannte Administratorkonten, neue geplante Aufgaben, Warnungen, die niemand erklären kann.',
      firstMove: 'Nicht aufräumen. Erst das Ausmass verstehen, sonst bleibt ein zweiter Zugang unentdeckt.',
      signs: [
        'Konten, Dienste oder geplante Aufgaben, die niemand angelegt hat.',
        'Fernwartungs- oder Tunnel-Software auf Servern, die nicht dorthin gehört.',
        'Anmeldungen von Dienstkonten auf Arbeitsplätzen.',
        'Eine Schwachstelle in einem Ihrer Systeme am Internet wurde veröffentlicht – und war länger offen.',
      ],
      now: [
        'Funde dokumentieren und sichern, bevor etwas gelöscht wird.',
        'Die ausgenutzte Schwachstelle schliessen, Systeme aber nicht neu aufsetzen.',
        'Passwortwechsel für privilegierte Konten koordiniert und gleichzeitig planen, nicht einzeln.',
      ],
      dont: [
        'Nicht einzelne Funde entfernen und den Fall schliessen. Angreifer legen fast immer mehrere Zugänge an.',
        'Nicht annehmen, dass nichts passiert ist, nur weil nichts kaputt ist.',
      ],
      recovery: [
        { title: 'Ausmass bestimmen', body: 'Wir suchen systematisch nach allen Zugängen und Persistenzmechanismen, nicht nur nach dem ersten Fund.' },
        { title: 'Gleichzeitig entfernen', body: 'Alle Zugänge werden in einem koordinierten Schritt geschlossen, damit der Angreifer nicht über einen verbliebenen Weg reagiert.' },
        { title: 'Nachweis führen', body: 'Am Ende steht eine belastbare Aussage, ob Daten abgeflossen sind. Sie brauchen sie für Meldepflichten, Kunden und Versicherung.' },
      ],
      insurer: [
        'Datum der Entdeckung und der vermuteten ersten Kompromittierung',
        'Gefundene Zugänge und deren Entfernung',
        'Ergebnis der Prüfung auf Datenabfluss',
      ],
      faq: [
        { q: 'Es ist ja nichts passiert. Müssen wir trotzdem handeln?', a: 'Ja. Ein unbemerkter Zugang ist die Vorstufe zu Ransomware oder Datendiebstahl. Jetzt ist der günstigste Zeitpunkt, ihn zu entfernen.' },
        { q: 'Wie war das möglich?', a: 'Häufig über eine bekannte Schwachstelle in einem System am Internet. Laut VulnCheck wurden 2025 rund 29 % der ausgenutzten Schwachstellen am Tag ihrer Veröffentlichung oder früher angegriffen – schneller, als viele Patch-Zyklen reagieren.' },
      ],
    },
    en: {
      slug: 'compromise-without-objective',
      name: 'Compromise without a clear objective',
      short: 'Someone is inside, but there is no extortion and no visible damage.',
      title: 'Compromise without a clear objective: someone is in. But why?',
      lead: 'Sometimes you find an attacker and nothing has happened: no encryption, no demand, no money gone. As attacks become automated, access is collected in advance and resold. Quiet does not mean harmless. The access will be used later, by whoever buys it.',
      firstSign: 'Unknown admin accounts, new scheduled tasks, alerts nobody can explain.',
      firstMove: 'Do not clean up. Understand the scope first, or a second foothold stays hidden.',
      signs: [
        'Accounts, services or scheduled tasks nobody created.',
        'Remote-access or tunnelling software on servers where it does not belong.',
        'Service accounts signing in to workstations.',
        'A vulnerability in one of your internet-facing systems was published – and had been open for a while.',
      ],
      now: [
        'Document and preserve findings before anything is deleted.',
        'Close the exploited vulnerability, but do not rebuild systems yet.',
        'Plan privileged password changes to happen together and coordinated, not one by one.',
      ],
      dont: [
        'Do not remove single findings and close the case. Attackers almost always plant several footholds.',
        'Do not assume nothing happened just because nothing is broken.',
      ],
      recovery: [
        { title: 'Determine the scope', body: 'We search systematically for every access path and persistence mechanism, not just the first finding.' },
        { title: 'Remove at once', body: 'All footholds are closed in one coordinated step so the attacker cannot react through a remaining path.' },
        { title: 'Prove it', body: 'You end with a defensible statement on whether data left. You need it for reporting duties, customers and insurers.' },
      ],
      insurer: [
        'Date of discovery and of the suspected initial compromise',
        'Footholds found and their removal',
        'Result of the data-exfiltration review',
      ],
      faq: [
        { q: 'Nothing happened. Do we still need to act?', a: 'Yes. An unnoticed foothold is the precursor to ransomware or data theft. Now is the cheapest moment to remove it.' },
        { q: 'How was this possible?', a: 'Often through a known vulnerability in an internet-facing system. According to VulnCheck, about 29% of vulnerabilities exploited in 2025 were attacked on or before the day they were published – faster than many patch cycles.' },
      ],
    },
  },
];

export const incidentById = (id: IncidentId): Incident => {
  const found = incidents.find((i) => i.id === id);
  if (!found) throw new Error(`Unknown incident ${id}`);
  return found;
};
