---
title: 'Harvest now, decrypt later: moving TLS, VPN and SSH to ML-KEM'
description: 'Attackers store encrypted traffic today to decrypt it later. Which connections to move first to hybrid key exchange with ML-KEM (FIPS 203), and how to check them.'
lang: en
slug: harvest-now-decrypt-later-ml-kem
key: pq-hndl
audience: companies
published: 2026-12-09
---

Signatures become a problem once the quantum computer exists. Confidentiality already is one: traffic recorded now can be decrypted as soon as the key exchange (ECDHE, RSA) falls. For data that must stay confidential for ten years, today’s encryption is what counts.

## What to move first

- **Data with long confidentiality:** health data, financial and customer data, engineering and research data, government data.
- **Connections over networks you do not control:** site-to-site VPN, remote access, replication and backups over WAN or cloud.
- **Long-lived devices:** industrial and medical equipment whose firmware you will still run in ten years.

## TLS 1.3

- The hybrid group `X25519MLKEM768` combines X25519 with ML-KEM-768. It is on by default in current Chrome and Firefox; OpenSSL supports ML-KEM from version 3.5.
- Check: `openssl s_client -connect host:443 -groups X25519MLKEM768` (OpenSSL 3.5) shows whether the server negotiates the group.
- Size: an ML-KEM-768 encapsulation key is 1,184 bytes, the ciphertext 1,088 bytes. The ClientHello no longer fits in one packet. Middleboxes that cannot cope drop connections. Test proxies, firewalls and load balancers before rollout.

## SSH

- OpenSSH defaults to `sntrup761x25519-sha512` since version 9.0 and to `mlkem768x25519-sha256` since version 10.0.
- Check: `ssh -Q kex` lists supported methods, `ssh -vv host 2>&1 | grep "kex: algorithm"` shows the negotiated one.

## VPN

- IKEv2 allows multiple key exchanges (RFC 9370); ML-KEM for IKEv2 is being standardised. Ask your vendor for version and timeline.
- WireGuard: an additional pre-shared key protects against later decryption in the meantime; Rosenpass adds a post-quantum key exchange to WireGuard.

## Inventory

- No inventory, no migration: where is which cryptography used, in protocols, libraries, hardware?
- A cryptography bill of materials (CBOM, part of CycloneDX from version 1.6) records it machine-readably.
- Hardware security modules and smart cards have the longest replacement cycles. Plan them first.
