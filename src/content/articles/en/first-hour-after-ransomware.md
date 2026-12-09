---
title: 'The first hour after a ransomware attack'
description: 'What to do and not to do in the first 60 minutes after a ransomware attack, so that recovery takes days rather than weeks.'
lang: en
slug: first-hour-after-ransomware
key: first-hour-ransomware
audience: companies
published: 2026-11-24
sources:
  - publisher: 'NIST'
    title: 'SP 800-86: Guide to Integrating Forensic Techniques into Incident Response'
    url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf'
    date: '2006-08'
    note: 'Volatile data in memory is lost on shutdown.'
  - publisher: 'SecurityWeek'
    title: 'Recent Veeam Vulnerability Exploited in Ransomware Attacks'
    url: 'https://www.securityweek.com/recent-veeam-vulnerability-exploited-in-ransomware-attacks/'
    note: 'Ransomware groups attack backup servers (Sophos).'
  - publisher: 'No More Ransom (Europol und Partner)'
    title: 'No More Ransom'
    url: 'https://www.nomoreransom.org/en/index.html'
    note: 'Free decryption tools; paying guarantees nothing.'
  - publisher: 'BACS'
    title: 'Meldepflicht für Cyberangriffe auf kritische Infrastrukturen'
    url: 'https://www.bacs.admin.ch/de/meldepflicht'
    note: 'Duty since 1 April 2025, 24 hours, supplement within 14 days, fines.'
  - publisher: 'Microsoft Security Blog'
    title: 'From cookie theft to BEC: Attackers use AiTM phishing sites as entry point to further financial fraud'
    url: 'https://www.microsoft.com/en-us/security/blog/2022/07/12/from-cookie-theft-to-bec-attackers-use-aitm-phishing-sites-as-entry-point-to-further-financial-fraud/'
    date: '2022-07-12'
    note: 'AiTM phishing as the way into BEC; phishing-resistant sign-in with FIDO.'
---

Ransomware is usually noticed when it is too late: files no longer open and the screens show a ransom note. The attack itself often began days or weeks earlier. Even so, what you do in the first hour decides a lot: whether encryption keeps running, whether your backups survive and whether the insurer later has everything it needs.

The short version is a printable checklist on our [emergency page](/en/emergency/). Here is the reasoning, step by step.

## Minutes 0 to 10: stop the spread

**Disconnect, do not power off.** Pull the network cable and switch off Wi-Fi. Do not shut the devices down. Memory holds traces that are lost on shutdown: running processes, connections to the attackers.

**Suspend virtual machines**, do not shut them down. A suspended state preserves memory.

**Close remote access.** VPN, Remote Desktop, supplier maintenance access: anything that lets someone in from outside is locked now.

## Minutes 10 to 20: save the backups

Ransomware groups target backup servers, for example through flaws in backup software. If yours are still intact, they are the most valuable thing you have right now.

- Disconnect backup targets from the network.
- Change backup console credentials from a clean device.
- **Do not restore anything yet.** While the entry point is open, the attackers simply encrypt the restored data a second time.

## Minutes 20 to 40: communicate cleanly

Assume the attackers read your email and chats.

- Keep the crisis team small: one person who decides, one for IT, one for communication.
- Use the phone or a channel outside the affected environment.
- **No contact with the extortionists.** No reply and no payment before the situation is clear. Whether and how to negotiate is a decision for you, your insurer and specialists, not for the first hour.

## Minutes 40 to 60: report and record

**Insurer.** Notify your cyber insurer’s claims hotline. Check your policy for how fast you must report and whether service providers need approval first. We coordinate with your insurer.

**Log.** Who noticed what, and when? What has been done already? Photograph the ransom note with a phone. Insurer, authorities and forensics all need this timeline.

**Authorities.** A criminal complaint with the cantonal police is advisable and the basis for prosecution. Operators of critical infrastructure must report to the BACS within 24 hours. Other deadlines are in our article on [reporting obligations](/en/blog/swiss-cyber-incident-reporting-obligations/).

## What not to do

- Reimage devices or restore backups before the entry point is known.
- Try decryption tools from the internet.
- Delete logs, “clean up” or delete accounts. Disable, yes. Delete, no.
- Pay a ransom hoping it will be faster. Payment guarantees nothing.

## What comes next

After the first hour the real work starts: containment, evidence preservation, a recovery plan ordered by business value, and the rebuild on a clean base. Identity first, such as Active Directory or Entra ID, then the systems you need to deliver, invoice and run payroll.

If you are affected right now: [report the incident](/en/emergency/). An email address is enough and our reply comes immediately.
