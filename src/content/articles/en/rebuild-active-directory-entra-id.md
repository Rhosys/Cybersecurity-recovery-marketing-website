---
title: 'Rebuilding Active Directory and Entra ID after a compromise'
description: 'Why password resets are not enough: krbtgt, tier 0, golden tickets, sync accounts and federation trust. The order for a clean rebuild of your identity infrastructure.'
lang: en
slug: rebuild-active-directory-entra-id
key: ad-rebuild
audience: companies
published: 2026-12-09
sources:
  - publisher: 'Microsoft Security Blog'
    title: 'Advice for incident responders on recovery from systemic identity compromises'
    url: 'https://www.microsoft.com/en-us/security/blog/2020/12/21/advice-for-incident-responders-on-recovery-from-systemic-identity-compromises/'
    date: '2020-12-21'
    note: 'Reset krbtgt twice, token-signing certificates and federation trust, review domain changes.'
  - publisher: 'Microsoft Learn'
    title: 'Active Directory Forest Recovery Guide'
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-guide'
    note: 'Procedure for recovering the forest.'
  - publisher: 'Microsoft Learn'
    title: 'Maximum lifetime for user ticket'
    url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/maximum-lifetime-for-user-ticket'
    note: 'Default ticket lifetime 10 hours.'
  - publisher: 'Microsoft Learn'
    title: 'Microsoft Entra Connect: Seamless SSO FAQ'
    url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sso-faq'
    note: 'Roll over the Kerberos key of the AZUREADSSO computer account at least every 30 days (Update-AzureADSSOForest).'
  - publisher: 'Microsoft Learn'
    title: 'Microsoft Entra Connect: Prerequisites and hardware'
    url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-install-prerequisites'
    note: 'Treat the Entra Connect server as a tier-0 component.'
  - publisher: 'Microsoft Learn'
    title: 'Revoke-MgUserSignInSession'
    url: 'https://learn.microsoft.com/en-us/powershell/module/microsoft.graph.users.actions/revoke-mgusersigninsession'
    note: 'Revoke sessions.'
  - publisher: 'Microsoft Learn'
    title: 'Windows LAPS overview'
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview'
    note: 'Management of local administrator passwords.'
---

Whoever had domain admin rights can issue their own access. With the hash of the `krbtgt` account, attackers forge Kerberos tickets (golden tickets) that stay valid until that account is reset twice. Resetting user passwords changes nothing. That is why every recovery starts with identity.

## Clean up or rebuild

- Decide on facts: how long was the attacker inside? Was there DCSync, i.e. reading every password hash? Which persistence is known?
- With long dwell time or unclear persistence, rebuilding the forest following the Microsoft Forest Recovery Guide is often faster than hunting every back door.

## Containment in Active Directory

- Review tier-0 accounts: Domain Admins, Enterprise Admins, Schema Admins, Administrators, accounts with DCSync rights (`Replicating Directory Changes All`).
- Hunt persistence: changes to `AdminSDHolder`, new group policies, services and scheduled tasks on domain controllers, SID history, unusual delegations.
- Reset `krbtgt` twice, at least the maximum ticket lifetime apart (default: 10 hours) plus replication time. Microsoft provides a script for this.
- Rotate service accounts with Kerberos SPNs (Kerberoasting) and replace them with group managed service accounts.

## Hybrid environments and Entra ID

- The Entra Connect server is tier 0. Rotate the sync accounts, review or rebuild the server.
- With Seamless SSO, roll over the Kerberos key of the `AZUREADSSO` computer account (`Update-AzureADSSOForest`; Microsoft recommends at least every 30 days).
- Revoke sessions (`Revoke-MgUserSignInSession`), review privileged roles and Conditional Access changes.
- Review app registrations and service principals for new secrets and certificates, clean up OAuth consent grants.
- Check federation: new federated domains or token-signing certificates. If control over them is lost, Microsoft advises removing the trust and moving to cloud identities for the time being.

## Afterwards

- Tiering with privileged access workstations for administrators.
- Windows LAPS for local administrator accounts.
- FIDO2 for every privileged account.
- Measure attack paths regularly with the tools in the [emergency kit](/en/emergency-kit/).
