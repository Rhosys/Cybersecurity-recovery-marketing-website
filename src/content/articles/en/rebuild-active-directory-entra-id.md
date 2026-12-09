---
title: 'Rebuilding Active Directory and Entra ID after a compromise'
description: 'Why password resets are not enough: krbtgt, tier 0, golden tickets, sync accounts and federation trust. The order for a clean rebuild of your identity infrastructure.'
lang: en
slug: rebuild-active-directory-entra-id
key: ad-rebuild
audience: companies
published: 2026-12-09
---

Whoever had domain admin rights can issue their own access. With the hash of the `krbtgt` account, attackers forge Kerberos tickets (golden tickets) that stay valid until that account is reset twice. Resetting user passwords changes nothing. That is why every recovery starts with identity.

## Clean up or rebuild

- Decide on facts: how long was the attacker inside? Was there DCSync, i.e. reading every password hash? Which persistence is known?
- With long dwell time or unclear persistence, rebuilding the forest following the Microsoft Forest Recovery Guide is often faster than hunting every back door.

## Containment in Active Directory

- Review tier-0 accounts: Domain Admins, Enterprise Admins, Schema Admins, Administrators, accounts with DCSync rights (`Replicating Directory Changes All`).
- Hunt persistence: changes to `AdminSDHolder`, new group policies, services and scheduled tasks on domain controllers, SID history, unusual delegations.
- Reset `krbtgt` twice, at least the maximum ticket lifetime apart (default: 10 hours) plus replication time. Microsoft provides the `New-KrbtgtKeys.ps1` script for this.
- Rotate service accounts with Kerberos SPNs (Kerberoasting) and replace them with group managed service accounts.

## Hybrid environments and Entra ID

- The Entra Connect server is tier 0. Rotate the sync accounts, review or rebuild the server.
- With Seamless SSO, roll over the Kerberos key of the `AZUREADSSOACC` computer account.
- Revoke sessions (`Revoke-MgUserSignInSession`), review privileged roles and Conditional Access changes.
- Review app registrations and service principals for new secrets and certificates, clean up OAuth consent grants.
- Check federation: new federated domains or token-signing certificates point to golden SAML.

## Afterwards

- Tiering with privileged access workstations for administrators.
- Windows LAPS for local administrator accounts.
- FIDO2 for every privileged account.
- Measure attack paths regularly with the tools in the [emergency kit](/en/emergency-kit/).
