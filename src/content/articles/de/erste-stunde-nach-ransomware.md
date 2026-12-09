---
title: 'Die erste Stunde nach einem Ransomware-Angriff'
description: 'Was Sie in den ersten 60 Minuten nach einem Ransomware-Angriff tun und lassen sollten, damit die Wiederherstellung Tage dauert und nicht Wochen.'
lang: de
slug: erste-stunde-nach-ransomware
key: first-hour-ransomware
audience: companies
published: 2026-11-24
sources:
  - publisher: 'NIST'
    title: 'SP 800-86: Guide to Integrating Forensic Techniques into Incident Response'
    url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf'
    date: '2006-08'
    note: 'Flüchtige Daten im Arbeitsspeicher gehen beim Ausschalten verloren.'
  - publisher: 'SecurityWeek'
    title: 'Recent Veeam Vulnerability Exploited in Ransomware Attacks'
    url: 'https://www.securityweek.com/recent-veeam-vulnerability-exploited-in-ransomware-attacks/'
    note: 'Ransomware-Gruppen greifen Backup-Server an (Sophos).'
  - publisher: 'No More Ransom (Europol und Partner)'
    title: 'No More Ransom'
    url: 'https://www.nomoreransom.org/en/index.html'
    note: 'Kostenlose Entschlüsselungswerkzeuge; eine Zahlung garantiert nichts.'
  - publisher: 'BACS'
    title: 'Meldepflicht für Cyberangriffe auf kritische Infrastrukturen'
    url: 'https://www.bacs.admin.ch/de/meldepflicht'
    note: 'Meldepflicht seit 1. April 2025, 24 Stunden, Ergänzung innert 14 Tagen, Bussen.'
  - publisher: 'Microsoft Security Blog'
    title: 'From cookie theft to BEC: Attackers use AiTM phishing sites as entry point to further financial fraud'
    url: 'https://www.microsoft.com/en-us/security/blog/2022/07/12/from-cookie-theft-to-bec-attackers-use-aitm-phishing-sites-as-entry-point-to-further-financial-fraud/'
    date: '2022-07-12'
    note: 'AiTM-Phishing als Einstieg in BEC; phishing-resistente Anmeldung mit FIDO.'
---

Ransomware bemerkt man meist, wenn es zu spät ist: Dateien öffnen nicht mehr, auf den Bildschirmen steht eine Lösegeldforderung. Der Angriff selbst hat oft Tage oder Wochen vorher begonnen. Was Sie jetzt in der ersten Stunde tun, entscheidet trotzdem viel: ob die Verschlüsselung weiterläuft, ob Ihre Sicherungen überleben und ob die Versicherung später alles hat, was sie braucht.

Die kurze Version steht als druckbare Checkliste auf unserer [Notfallseite](/de/notfall/). Hier die Begründung, Schritt für Schritt.

## Minute 0 bis 10: Ausbreitung stoppen

**Netz trennen, nicht ausschalten.** Ziehen Sie das Netzwerkkabel, schalten Sie WLAN aus. Fahren Sie die Geräte nicht herunter. Im Arbeitsspeicher liegen Spuren, die beim Ausschalten verloren gehen: laufende Prozesse, Verbindungen zu den Angreifern.

**Virtuelle Maschinen pausieren**, nicht herunterfahren. Ein pausierter Zustand bewahrt den Arbeitsspeicher.

**Fernzugänge schliessen.** VPN, Remote Desktop, Fernwartung durch Lieferanten: Alles, worüber jemand von aussen hereinkommt, wird jetzt gesperrt.

## Minute 10 bis 20: Sicherungen retten

Ransomware-Gruppen greifen gezielt Backup-Server an, etwa über Schwachstellen in der Backup-Software. Sind Ihre noch intakt, ist das der wichtigste Besitz, den Sie gerade haben.

- Sicherungsziele vom Netz trennen.
- Zugänge zur Backup-Konsole von einem sauberen Gerät aus ändern.
- **Noch nichts zurückspielen.** Solange das Einfallstor offen ist, verschlüsseln die Angreifer die wiederhergestellten Daten einfach ein zweites Mal.

## Minute 20 bis 40: sauber kommunizieren

Gehen Sie davon aus, dass die Angreifer Ihre E-Mails und Chats mitlesen.

- Krisenteam klein halten: eine Person, die entscheidet, eine für die IT, eine für die Kommunikation.
- Telefon oder ein Kanal ausserhalb der betroffenen Umgebung.
- **Kein Kontakt mit den Erpressern.** Weder Antwort noch Zahlung, bevor die Lage geklärt ist. Ob und wie verhandelt wird, ist eine Entscheidung mit Versicherung und Fachleuten, nicht in der ersten Stunde.

## Minute 40 bis 60: melden und festhalten

**Versicherung.** Informieren Sie die Schadenhotline Ihrer Cyberversicherung. Prüfen Sie in der Police, wie schnell Sie melden müssen und ob Dienstleister vorher freigegeben werden müssen. Wir stimmen uns mit Ihrer Versicherung ab.

**Logbuch.** Wer hat wann was bemerkt? Was wurde schon unternommen? Fotografieren Sie die Lösegeldforderung mit dem Smartphone. Diese Zeitachse brauchen Versicherung, Behörden und Forensik.

**Behörden.** Eine Strafanzeige bei der Kantonspolizei ist empfehlenswert und Voraussetzung für die Strafverfolgung. Betreiber kritischer Infrastrukturen müssen innert 24 Stunden ans BACS melden. Welche Fristen sonst gelten, steht in unserem Artikel zu den [Meldepflichten](/de/blog/meldepflichten-cyberangriff-schweiz/).

## Was Sie nicht tun sollten

- Geräte neu aufsetzen oder Sicherungen zurückspielen, bevor das Einfallstor bekannt ist.
- Entschlüsselungsprogramme aus dem Internet ausprobieren.
- Protokolle löschen, «aufräumen», Konten löschen. Sperren ja, löschen nein.
- Lösegeld zahlen in der Hoffnung, dass es schneller geht. Eine Zahlung garantiert nichts.

## Was danach kommt

Nach der ersten Stunde beginnt die eigentliche Arbeit: Eindämmung, Beweissicherung, ein Wiederherstellungsplan nach Geschäftswert und der Wiederaufbau auf sauberer Basis. Zuerst die Identitäten wie Active Directory oder Entra ID, dann die Systeme, mit denen Sie liefern, fakturieren und Löhne zahlen.

Wenn Sie gerade betroffen sind: [Melden Sie den Notfall](/de/notfall/). Eine E-Mail-Adresse genügt, unsere Antwort kommt sofort.
