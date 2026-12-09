---
title: 'Cloned voices, fake video calls: technical defences against AI fraud'
description: 'How attackers clone your executives’ voices from seconds of audio, why training alone is not enough, and which processes and controls protect your payments.'
lang: en
slug: deepfake-ceo-fraud-defence
key: ai-deepfake
audience: companies
published: 2026-12-09
---

In early 2024 an employee of the engineering firm Arup in Hong Kong transferred about USD 25 million after a video conference with what appeared to be the CFO and several colleagues. Every other participant was fake. In Switzerland, the BACS has recorded rising reports of CEO fraud for years. AI makes this fraud more convincing, faster and cheaper.

## How the attack works technically

- **Voice clone:** a few seconds of public audio is enough, from interviews, webinars or voice messages. Real-time voice conversion allows phone calls in the cloned voice.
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
