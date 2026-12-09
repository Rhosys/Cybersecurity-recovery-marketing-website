---
title: 'Active Directory und Entra ID nach einer Kompromittierung wiederaufbauen'
description: 'Warum Passwort-Resets nicht reichen: krbtgt, Tier 0, Golden Ticket, Synchronisationskonten und Föderationsvertrauen. Die Reihenfolge für einen sauberen Neuaufbau der Identitäten.'
lang: de
slug: active-directory-entra-id-wiederaufbau
key: ad-rebuild
audience: companies
published: 2026-12-09
---

Wer Domain-Admin-Rechte hatte, kann sich selbst Zugänge ausstellen. Mit dem Hash des `krbtgt`-Kontos erzeugen Angreifer eigene Kerberos-Tickets (Golden Ticket), die bis zum zweifachen Reset dieses Kontos gültig bleiben. Passwort-Resets für Benutzer ändern daran nichts. Deshalb beginnt jede Wiederherstellung bei der Identität.

## Bereinigen oder neu aufbauen

- Entscheidungsgrundlage: Wie lange war der Angreifer im Netz? Gab es DCSync, also das Auslesen aller Passwort-Hashes? Welche Persistenz ist bekannt?
- Bei langer Verweildauer oder unklarer Persistenz ist ein Neuaufbau der Gesamtstruktur nach dem Microsoft Forest Recovery Guide oft schneller als die Suche nach jeder Hintertür.

## Eindämmung in Active Directory

- Tier-0-Konten prüfen: Domain Admins, Enterprise Admins, Schema Admins, Administrators, Konten mit DCSync-Rechten (`Replicating Directory Changes All`).
- Persistenz suchen: Änderungen an `AdminSDHolder`, neue Gruppenrichtlinien, Dienste und geplante Aufgaben auf Domain Controllern, SID-History, ungewöhnliche Delegierungen.
- `krbtgt` zweimal zurücksetzen, mit Abstand mindestens der maximalen Ticket-Lebensdauer (Standard: 10 Stunden) plus Replikationszeit. Microsoft stellt dafür das Skript `New-KrbtgtKeys.ps1` bereit.
- Dienstkonten mit Kerberos-SPN rotieren (Kerberoasting) und durch Group Managed Service Accounts ersetzen.

## Hybride Umgebungen und Entra ID

- Der Entra-Connect-Server ist Tier 0. Synchronisationskonten rotieren, Server prüfen oder neu aufsetzen.
- Bei Seamless SSO den Kerberos-Schlüssel des Computerkontos `AZUREADSSOACC` erneuern.
- Sitzungen widerrufen (`Revoke-MgUserSignInSession`), privilegierte Rollen und Conditional-Access-Änderungen prüfen.
- App-Registrierungen und Service Principals auf neue Geheimnisse und Zertifikate prüfen, OAuth-Freigaben (Consent Grants) bereinigen.
- Föderation prüfen: neue verbundene Domänen oder Token-Signaturzertifikate deuten auf Golden SAML.

## Danach

- Tiering mit Privileged Access Workstations für Administratoren.
- Windows LAPS für lokale Administratorkonten.
- FIDO2 für alle privilegierten Konten.
- Angriffspfade regelmässig messen, mit den Werkzeugen aus dem [Notfallkoffer](/de/notfallkoffer/).
