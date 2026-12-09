---
title: 'Active Directory und Entra ID nach einer Kompromittierung wiederaufbauen'
description: 'Warum Passwort-Resets nicht reichen: krbtgt, Tier 0, Golden Ticket, Synchronisationskonten und Föderationsvertrauen. Die Reihenfolge für einen sauberen Neuaufbau der Identitäten.'
lang: de
slug: active-directory-entra-id-wiederaufbau
key: ad-rebuild
audience: companies
published: 2026-12-09
sources:
  - publisher: 'Microsoft Security Blog'
    title: 'Advice for incident responders on recovery from systemic identity compromises'
    url: 'https://www.microsoft.com/en-us/security/blog/2020/12/21/advice-for-incident-responders-on-recovery-from-systemic-identity-compromises/'
    date: '2020-12-21'
    note: 'krbtgt zweimal zurücksetzen, Token-Signaturzertifikate und Föderationsvertrauen, Änderungen an Domänen prüfen.'
  - publisher: 'Microsoft Learn'
    title: 'Active Directory Forest Recovery Guide'
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-guide'
    note: 'Vorgehen für den Wiederaufbau der Gesamtstruktur.'
  - publisher: 'Microsoft Learn'
    title: 'Maximum lifetime for user ticket'
    url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/maximum-lifetime-for-user-ticket'
    note: 'Standard-Ticketlebensdauer 10 Stunden.'
  - publisher: 'Microsoft Learn'
    title: 'Microsoft Entra Connect: Seamless SSO FAQ'
    url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sso-faq'
    note: 'Kerberos-Schlüssel des Computerkontos AZUREADSSO mindestens alle 30 Tage erneuern (Update-AzureADSSOForest).'
  - publisher: 'Microsoft Learn'
    title: 'Microsoft Entra Connect: Prerequisites and hardware'
    url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-install-prerequisites'
    note: 'Entra-Connect-Server als Tier-0-Komponente behandeln.'
  - publisher: 'Microsoft Learn'
    title: 'Revoke-MgUserSignInSession'
    url: 'https://learn.microsoft.com/en-us/powershell/module/microsoft.graph.users.actions/revoke-mgusersigninsession'
    note: 'Sitzungen widerrufen.'
  - publisher: 'Microsoft Learn'
    title: 'Windows LAPS overview'
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview'
    note: 'Verwaltung lokaler Administratorpasswörter.'
---

Wer Domain-Admin-Rechte hatte, kann sich selbst Zugänge ausstellen. Mit dem Hash des `krbtgt`-Kontos erzeugen Angreifer eigene Kerberos-Tickets (Golden Ticket), die bis zum zweifachen Reset dieses Kontos gültig bleiben. Passwort-Resets für Benutzer ändern daran nichts. Deshalb beginnt jede Wiederherstellung bei der Identität.

## Bereinigen oder neu aufbauen

- Entscheidungsgrundlage: Wie lange war der Angreifer im Netz? Gab es DCSync, also das Auslesen aller Passwort-Hashes? Welche Persistenz ist bekannt?
- Bei langer Verweildauer oder unklarer Persistenz ist ein Neuaufbau der Gesamtstruktur nach dem Microsoft Forest Recovery Guide oft schneller als die Suche nach jeder Hintertür.

## Eindämmung in Active Directory

- Tier-0-Konten prüfen: Domain Admins, Enterprise Admins, Schema Admins, Administrators, Konten mit DCSync-Rechten (`Replicating Directory Changes All`).
- Persistenz suchen: Änderungen an `AdminSDHolder`, neue Gruppenrichtlinien, Dienste und geplante Aufgaben auf Domain Controllern, SID-History, ungewöhnliche Delegierungen.
- `krbtgt` zweimal zurücksetzen, mit Abstand mindestens der maximalen Ticket-Lebensdauer (Standard: 10 Stunden) plus Replikationszeit. Microsoft stellt dafür ein Skript bereit.
- Dienstkonten mit Kerberos-SPN rotieren (Kerberoasting) und durch Group Managed Service Accounts ersetzen.

## Hybride Umgebungen und Entra ID

- Der Entra-Connect-Server ist Tier 0. Synchronisationskonten rotieren, Server prüfen oder neu aufsetzen.
- Bei Seamless SSO den Kerberos-Schlüssel des Computerkontos `AZUREADSSO` erneuern (`Update-AzureADSSOForest`; Microsoft empfiehlt mindestens alle 30 Tage).
- Sitzungen widerrufen (`Revoke-MgUserSignInSession`), privilegierte Rollen und Conditional-Access-Änderungen prüfen.
- App-Registrierungen und Service Principals auf neue Geheimnisse und Zertifikate prüfen, OAuth-Freigaben (Consent Grants) bereinigen.
- Föderation prüfen: neue verbundene Domänen oder Token-Signaturzertifikate. Ist die Kontrolle darüber verloren, rät Microsoft, das Vertrauen zu entfernen und vorübergehend auf Cloud-Identitäten umzustellen.

## Danach

- Tiering mit Privileged Access Workstations für Administratoren.
- Windows LAPS für lokale Administratorkonten.
- FIDO2 für alle privilegierten Konten.
- Angriffspfade regelmässig messen, mit den Werkzeugen aus dem [Notfallkoffer](/de/notfallkoffer/).
