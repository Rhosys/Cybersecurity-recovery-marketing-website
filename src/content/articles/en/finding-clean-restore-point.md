---
title: 'Finding the last clean restore point'
description: 'Immutable backups only help if you know which state is clean. Determine dwell time, check backups in isolation and restore without reinfection.'
lang: en
slug: finding-clean-restore-point
key: clean-restore
audience: companies
published: 2026-12-09
sources:
  - publisher: 'Google Cloud (Mandiant)'
    title: 'M-Trends 2025'
    url: 'https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2025'
    note: 'Median attacker dwell time: 11 days.'
  - publisher: 'AWS'
    title: 'Locking objects with Object Lock'
    url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html'
    note: 'WORM storage, compliance mode.'
  - publisher: 'Veeam'
    title: 'Hardened Repository'
    url: 'https://helpcenter.veeam.com/docs/backup/vsphere/hardened_repository.html'
    note: 'Immutable backups on a hardened Linux repository.'
  - publisher: 'Veeam'
    title: '3-2-1 Backup Rule Explained'
    url: 'https://www.veeam.com/blog/321-backup-rule.html'
    note: 'The 3-2-1-1-0 rule.'
  - publisher: 'SecurityWeek'
    title: 'Recent Veeam Vulnerability Exploited in Ransomware Attacks'
    url: 'https://www.securityweek.com/recent-veeam-vulnerability-exploited-in-ransomware-attacks/'
    note: 'Ransomware groups attack backup servers (Sophos).'
---

Encryption is usually the end of an attack, not the start. According to Mandiant’s M-Trends 2025, attackers stayed undetected for a median of 11 days, planting back doors in that time. The last backup before encryption contains them. Restore it unchecked and you bring the attacker back.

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
