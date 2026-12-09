---
title: 'Cloned voices, fake video calls: technical defences against AI fraud'
description: 'How attackers clone your executives’ voices from public recordings, why training alone is not enough, and which processes and controls protect your payments.'
lang: en
slug: deepfake-ceo-fraud-defence
key: ai-deepfake
audience: companies
published: 2026-12-09
sources:
  - publisher: 'CNN'
    title: 'Arup revealed as victim of $25 million deepfake scam involving Hong Kong employee'
    url: 'https://edition.cnn.com/2024/05/16/tech/arup-deepfake-scam-loss-hong-kong-intl-hnk/index.html'
    date: '2024-05-16'
    note: 'The Arup case: about USD 25 million after a fake video conference.'
  - publisher: 'Netzwoche'
    title: 'CEO-Fraud und betrügerische Gewinnspiele nehmen zu'
    url: 'https://www.netzwoche.ch/news/2025-05-06/ceo-fraud-und-betruegerische-gewinnspiele-nehmen-zu'
    date: '2025-05-06'
    note: 'BACS: sharp rise in CEO fraud in the second half of 2024.'
  - publisher: 'Microsoft Security Blog'
    title: 'From cookie theft to BEC: Attackers use AiTM phishing sites as entry point to further financial fraud'
    url: 'https://www.microsoft.com/en-us/security/blog/2022/07/12/from-cookie-theft-to-bec-attackers-use-aitm-phishing-sites-as-entry-point-to-further-financial-fraud/'
    date: '2022-07-12'
    note: 'AiTM phishing as the way into BEC; phishing-resistant sign-in with FIDO.'
  - publisher: 'IETF'
    title: 'RFC 7489: Domain-based Message Authentication, Reporting, and Conformance (DMARC)'
    url: 'https://www.rfc-editor.org/rfc/rfc7489'
    note: 'DMARC policy p=reject.'
---

In early 2024 an employee of the engineering firm Arup in Hong Kong transferred about USD 25 million after a video conference with what appeared to be the CFO and several colleagues. Every other participant was fake. In Switzerland, the BACS reported a sharp rise in CEO fraud in the second half of 2024. AI makes this fraud more convincing, faster and cheaper.

## How the attack works technically

- **Voice clone:** public recordings serve as the template, from interviews, webinars or voice messages.
- **Video:** face swapping in video conferences, often with a “bad connection” to excuse artefacts.
- **Context from the mailbox:** the most convincing cases combine the deepfake with a compromised mailbox (business email compromise). The attacker knows current projects, suppliers and tone.
- **Phishing without mistakes:** language models write flawless, personalised messages in every national language.

## Controls that work

- **Payment process:** call back on a known number from master data, never one from the message. Four-eyes approval above a fixed amount. IBAN changes only with a waiting period and separate confirmation.
- **Code word:** for emergency instructions from management, an agreed code word or a question only real participants can answer.
- **Email authentication:** SPF, DKIM and DMARC with `p=reject`; external-sender banners; monitoring of lookalike domains.
- **Phishing-resistant sign-in:** FIDO2 keys or passkeys stop adversary-in-the-middle phishing, which hands attackers the mailboxes.
- **Meetings:** label external participants, use a lobby, no approvals in calls.

## If it has happened

1. Call the bank immediately and request a payment recall. The earlier, the better the odds.
2. Check the mailbox: forwarding rules, new sign-ins, OAuth consents. The deepfake is often just the visible part of a BEC case.
3. Preserve evidence: recordings, call logs, original emails.
4. File a criminal complaint with the cantonal police.

See also: [business email compromise](/en/incidents/business-email-compromise/) and the [emergency kit](/en/emergency-kit/).
