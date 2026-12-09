---
title: 'Finding the last clean restore point'
description: 'Immutable backups only help if you know which state is clean. Determine dwell time, check backups in isolation and restore without reinfection.'
lang: en
slug: finding-clean-restore-point
key: clean-restore
audience: companies
published: 2026-12-09
---

Encryption is usually the end of an attack, not the start. Attackers are often inside for days or weeks before and plant back doors. The last backup before encryption contains them. Restore it unchecked and you bring the attacker back.

## 1. Establish the timeline

- Determine first access from VPN, sign-in, firewall and EDR logs.
- Date the first persistence: new accounts, services, scheduled tasks, remote-access software.
- Result: a point before which systems can count as clean, and one from which data is needed.

## 2. Check the backups

- **Immutability:** S3 Object Lock in compliance mode, hardened Linux repositories with immutability, WORM tape. Only what the attacker could not delete is reliable.
- **Backup server:** was the backup console itself compromised? Ransomware groups target flaws in backup software, see [Veeam CVE-2024-40711](/en/vulnerabilities/cve-2024-40711-veeam/).
- **Audit log:** deleted backups, shortened retention, disabled jobs.

## 3. Restore in isolation

- Restore into a separate network with no connection to production (clean room).
- Check with current signatures plus YARA and IOC scanners, compare autostart entries and scheduled tasks, review accounts.
- Restore or rebuild systems from an older clean state; bring data back from the latest verified state before encryption.

## 4. Order

1. Identity (Active Directory, Entra ID).
2. Core systems your business runs on: production, ERP, invoicing, payroll.
3. Everything else.

## 5. Practise beforehand

- Regular restore tests with measured duration.
- The 3-2-1-1-0 rule: three copies, two media, one off-site, one offline or immutable, zero errors in restore tests.
