---
title: 'Harvest now, decrypt later: TLS, VPN und SSH auf ML-KEM umstellen'
description: 'Angreifer speichern heute verschlüsselten Verkehr, um ihn später zu entschlüsseln. Welche Verbindungen zuerst auf hybride Schlüsselvereinbarung mit ML-KEM (FIPS 203) wechseln.'
lang: de
slug: harvest-now-decrypt-later-ml-kem
key: pq-hndl
audience: companies
published: 2026-12-09
sources:
  - publisher: 'NIST'
    title: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard'
    url: 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf'
    date: '2024-08'
    note: 'Grössen von Encapsulation Key und Ciphertext bei ML-KEM-768.'
  - publisher: 'IETF'
    title: 'RFC 10024: Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3'
    url: 'https://www.rfc-editor.org/rfc/rfc10024'
    note: 'Hybride Gruppe X25519MLKEM768.'
  - publisher: 'Cloudflare'
    title: 'State of the post-quantum Internet in 2025'
    url: 'https://blog.cloudflare.com/pq-2025/'
    note: 'X25519MLKEM768 in allen grossen Browsern und OpenSSL standardmässig aktiv; Middleboxes und grosse ClientHellos.'
  - publisher: 'OpenSSL'
    title: 'OpenSSL 3.5 Series Release Notes'
    url: 'https://openssl-library.org/news/openssl-3.5-notes/'
    note: 'Unterstützung für ML-KEM und ML-DSA.'
  - publisher: 'OpenSSH'
    title: 'OpenSSH 10.0 release notes'
    url: 'https://www.openssh.com/txt/release-10.0'
    note: 'mlkem768x25519-sha256 als Standard.'
  - publisher: 'OpenSSH'
    title: 'OpenSSH 9.0 release notes'
    url: 'https://www.openssh.com/txt/release-9.0'
    note: 'sntrup761x25519-sha512 als Standard.'
  - publisher: 'IETF'
    title: 'RFC 9370: Multiple Key Exchanges in the Internet Key Exchange Protocol Version 2 (IKEv2)'
    url: 'https://www.rfc-editor.org/rfc/rfc9370'
    note: 'Mehrere Schlüsselaustausche in IKEv2.'
  - publisher: 'WireGuard'
    title: 'Protocol & Cryptography'
    url: 'https://www.wireguard.com/protocol/'
    note: 'Pre-Shared Key als zusätzliche Schutzschicht gegen Quantenangriffe.'
  - publisher: 'Rosenpass'
    title: 'Rosenpass'
    url: 'https://rosenpass.eu/'
    note: 'Post-Quanten-Schlüsselaustausch für WireGuard.'
  - publisher: 'CycloneDX'
    title: 'Cryptography Bill of Materials (CBOM)'
    url: 'https://cyclonedx.org/capabilities/cbom/'
    note: 'Maschinenlesbares Inventar der Kryptografie.'
  - publisher: 'Europäische Kommission'
    title: 'EU reinforces its cybersecurity with post-quantum cryptography'
    url: 'https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography'
    note: 'Beginn der Umstellung bis Ende 2026, kritische Infrastrukturen spätestens bis Ende 2030.'
---

Signaturen werden erst zum Problem, wenn es den Quantencomputer gibt. Vertraulichkeit ist es schon heute: Wer Verkehr jetzt mitschneidet, kann ihn entschlüsseln, sobald die Schlüsselvereinbarung (ECDHE, RSA) fällt. Für Daten, die zehn Jahre vertraulich bleiben müssen, zählt deshalb die Verschlüsselung von heute.

## Was zuerst umstellen

- **Daten mit langer Vertraulichkeit:** Gesundheitsdaten, Finanz- und Kundendaten, Konstruktions- und Forschungsdaten, Behördendaten.
- **Verbindungen über fremde Netze:** Site-to-Site-VPN, Fernzugriff, Replikation und Backups über WAN oder Cloud.
- **Langlebige Geräte:** Industrie- und Medizingeräte, deren Firmware Sie in zehn Jahren noch betreiben.

## TLS 1.3

- Die hybride Gruppe `X25519MLKEM768` kombiniert X25519 mit ML-KEM-768. Sie ist in aktuellen Versionen von Chrome und Firefox standardmässig aktiv; OpenSSL unterstützt ML-KEM ab Version 3.5.
- Prüfen: `openssl s_client -connect host:443 -groups X25519MLKEM768` (OpenSSL 3.5) zeigt, ob der Server die Gruppe aushandelt.
- Grösse: Der Encapsulation Key von ML-KEM-768 hat 1184 Bytes, der Ciphertext 1088 Bytes. Das ClientHello passt nicht mehr in ein Paket. Middleboxes, die das nicht verkraften, brechen Verbindungen ab. Testen Sie Proxies, Firewalls und Load Balancer vor dem Rollout.

## SSH

- OpenSSH verwendet seit Version 9.0 `sntrup761x25519-sha512` und seit Version 10.0 `mlkem768x25519-sha256` als Standard.
- Prüfen: `ssh -Q kex` listet die unterstützten Verfahren, `ssh -vv host 2>&1 | grep "kex: algorithm"` zeigt das ausgehandelte.

## VPN

- IKEv2 erlaubt zusätzliche Schlüsselaustausche (RFC 9370). Fragen Sie Ihren Hersteller, ab welcher Version ML-KEM unterstützt wird.
- WireGuard: Ein zusätzlicher Pre-Shared Key schützt als Übergangslösung vor späterer Entschlüsselung; Rosenpass ergänzt WireGuard um einen Post-Quanten-Schlüsselaustausch.

## Inventar

- Ohne Inventar keine Migration: Wo wird welche Kryptografie verwendet, in Protokollen, Bibliotheken, Hardware?
- Ein Cryptography Bill of Materials (CBOM, Teil von CycloneDX) hält das maschinenlesbar fest.
- Hardware wie HSMs und Smartcards lässt sich nicht per Update umstellen. Planen Sie sie früh ein.
