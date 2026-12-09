---
title: 'Den letzten sauberen Wiederherstellungspunkt finden'
description: 'Unveränderliche Backups helfen nur, wenn Sie wissen, welcher Stand sauber ist. Verweildauer bestimmen, Sicherungen isoliert prüfen und ohne Reinfektion zurückspielen.'
lang: de
slug: saubere-wiederherstellung-backups
key: clean-restore
audience: companies
published: 2026-12-09
sources:
  - publisher: 'Google Cloud (Mandiant)'
    title: 'M-Trends 2025'
    url: 'https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2025'
    note: 'Mittlere Verweildauer von Angreifern: 11 Tage.'
  - publisher: 'AWS'
    title: 'Locking objects with Object Lock'
    url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html'
    note: 'WORM-Speicher, Compliance-Modus.'
  - publisher: 'Veeam'
    title: 'Hardened Repository'
    url: 'https://helpcenter.veeam.com/docs/backup/vsphere/hardened_repository.html'
    note: 'Unveränderliche Sicherungen auf gehärtetem Linux-Repository.'
  - publisher: 'Veeam'
    title: '3-2-1 Backup Rule Explained'
    url: 'https://www.veeam.com/blog/321-backup-rule.html'
    note: 'Regel 3-2-1-1-0.'
  - publisher: 'SecurityWeek'
    title: 'Recent Veeam Vulnerability Exploited in Ransomware Attacks'
    url: 'https://www.securityweek.com/recent-veeam-vulnerability-exploited-in-ransomware-attacks/'
    note: 'Ransomware-Gruppen greifen Backup-Server an (Sophos).'
---

Die Verschlüsselung ist meist das Ende eines Angriffs, nicht der Anfang. Laut M-Trends 2025 von Mandiant blieben Angreifer im Mittel 11 Tage unentdeckt und legen in dieser Zeit Hintertüren an. Das letzte Backup vor der Verschlüsselung enthält diese Hintertüren mit. Wer es unbesehen zurückspielt, holt den Angreifer zurück.

## 1. Zeitachse bestimmen

- Ersten Zugriff aus VPN-, Anmelde-, Firewall- und EDR-Protokollen bestimmen.
- Erste Persistenz datieren: neue Konten, Dienste, geplante Aufgaben, Fernwartungssoftware.
- Ergebnis: ein Zeitpunkt, vor dem das System als sauber gelten kann, und einer, ab dem die Daten gebraucht werden.

## 2. Sicherungen prüfen

- **Unveränderlichkeit:** S3 Object Lock im Compliance-Modus, gehärtete Linux-Repositories mit Immutability, WORM-Bänder. Nur was der Angreifer nicht löschen konnte, ist verlässlich.
- **Backup-Server:** War die Backup-Konsole selbst kompromittiert? Ransomware-Gruppen nutzen gezielt Schwachstellen in Backup-Software, siehe [Veeam CVE-2024-40711](/de/schwachstellen/cve-2024-40711-veeam/).
- **Audit-Log:** Gelöschte Sicherungen, verkürzte Aufbewahrung, deaktivierte Jobs.

## 3. Isoliert wiederherstellen

- Wiederherstellung in ein getrenntes Netz ohne Verbindung zur Produktion (Clean Room).
- Prüfen mit aktuellen Signaturen sowie YARA- und IOC-Scannern, Autostart-Einträge und geplante Aufgaben vergleichen, Konten prüfen.
- Systeme aus einem älteren, sauberen Stand oder neu aufbauen, Daten aus dem jüngsten geprüften Stand vor der Verschlüsselung zurückholen.

## 4. Reihenfolge

1. Identitäten (Active Directory, Entra ID).
2. Kernsysteme, die Ihr Geschäft tragen: Produktion, ERP, Fakturierung, Lohn.
3. Alles andere.

## 5. Vorher üben

- Restore-Tests regelmässig und mit gemessener Dauer.
- Regel 3-2-1-1-0: drei Kopien, zwei Medien, eine extern, eine offline oder unveränderlich, null Fehler bei Restore-Tests.
