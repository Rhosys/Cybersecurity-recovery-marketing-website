---
title: 'Den letzten sauberen Wiederherstellungspunkt finden'
description: 'Unveränderliche Backups helfen nur, wenn Sie wissen, welcher Stand sauber ist. Verweildauer bestimmen, Sicherungen isoliert prüfen und ohne Reinfektion zurückspielen.'
lang: de
slug: saubere-wiederherstellung-backups
key: clean-restore
audience: companies
published: 2026-12-09
---

Die Verschlüsselung ist meist das Ende eines Angriffs, nicht der Anfang. Angreifer sind oft Tage oder Wochen vorher im Netz und legen Hintertüren an. Das letzte Backup vor der Verschlüsselung enthält diese Hintertüren mit. Wer es unbesehen zurückspielt, holt den Angreifer zurück.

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
