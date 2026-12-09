---
title: 'Harvest now, decrypt later: moving TLS, VPN and SSH to ML-KEM'
description: 'Attackers store encrypted traffic today to decrypt it later. Which connections to move first to hybrid key exchange with ML-KEM (FIPS 203), and how to check them.'
lang: en
slug: harvest-now-decrypt-later-ml-kem
key: pq-hndl
audience: companies
published: 2026-12-09
sources:
  - publisher: 'NIST'
    title: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard'
    url: 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf'
    date: '2024-08'
    note: 'Encapsulation key and ciphertext sizes for ML-KEM-768.'
  - publisher: 'IETF'
    title: 'RFC 10024: Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3'
    url: 'https://www.rfc-editor.org/rfc/rfc10024'
    note: 'Hybrid group X25519MLKEM768.'
  - publisher: 'Cloudflare'
    title: 'State of the post-quantum Internet in 2025'
    url: 'https://blog.cloudflare.com/pq-2025/'
    note: 'X25519MLKEM768 on by default in all major browsers and OpenSSL; middleboxes and large ClientHellos.'
  - publisher: 'OpenSSL'
    title: 'OpenSSL 3.5 Series Release Notes'
    url: 'https://openssl-library.org/news/openssl-3.5-notes/'
    note: 'Support for ML-KEM and ML-DSA.'
  - publisher: 'OpenSSH'
    title: 'OpenSSH 10.0 release notes'
    url: 'https://www.openssh.com/txt/release-10.0'
    note: 'mlkem768x25519-sha256 as default.'
  - publisher: 'OpenSSH'
    title: 'OpenSSH 9.0 release notes'
    url: 'https://www.openssh.com/txt/release-9.0'
    note: 'sntrup761x25519-sha512 as default.'
  - publisher: 'IETF'
    title: 'RFC 9370: Multiple Key Exchanges in the Internet Key Exchange Protocol Version 2 (IKEv2)'
    url: 'https://www.rfc-editor.org/rfc/rfc9370'
    note: 'Multiple key exchanges in IKEv2.'
  - publisher: 'WireGuard'
    title: 'Protocol & Cryptography'
    url: 'https://www.wireguard.com/protocol/'
    note: 'Pre-shared key as an extra layer against quantum attacks.'
  - publisher: 'Rosenpass'
    title: 'Rosenpass'
    url: 'https://rosenpass.eu/'
    note: 'Post-quantum key exchange for WireGuard.'
  - publisher: 'CycloneDX'
    title: 'Cryptography Bill of Materials (CBOM)'
    url: 'https://cyclonedx.org/capabilities/cbom/'
    note: 'Machine-readable cryptography inventory.'
  - publisher: 'Europäische Kommission'
    title: 'EU reinforces its cybersecurity with post-quantum cryptography'
    url: 'https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography'
    note: 'Start of the transition by the end of 2026, critical infrastructure no later than the end of 2030.'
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

- IKEv2 allows additional key exchanges (RFC 9370). Ask your vendor from which version ML-KEM is supported.
- WireGuard: an additional pre-shared key protects against later decryption in the meantime; Rosenpass adds a post-quantum key exchange to WireGuard.

## Inventory

- No inventory, no migration: where is which cryptography used, in protocols, libraries, hardware?
- A cryptography bill of materials (CBOM, part of CycloneDX) records it machine-readably.
- Hardware such as HSMs and smart cards cannot be switched by an update. Plan them early.
