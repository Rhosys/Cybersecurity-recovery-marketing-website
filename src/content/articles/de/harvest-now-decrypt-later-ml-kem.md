---
title: 'Harvest now, decrypt later: TLS, VPN und SSH auf ML-KEM umstellen'
description: 'Angreifer speichern heute verschlüsselten Verkehr, um ihn später zu entschlüsseln. Welche Verbindungen zuerst auf hybride Schlüsselvereinbarung mit ML-KEM (FIPS 203) wechseln.'
lang: de
slug: harvest-now-decrypt-later-ml-kem
key: pq-hndl
audience: companies
published: 2026-12-09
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

- IKEv2 erlaubt mehrere Schlüsselaustausche (RFC 9370); ML-KEM für IKEv2 ist in der Standardisierung. Fragen Sie Ihren Hersteller nach Version und Zeitplan.
- WireGuard: Ein zusätzlicher Pre-Shared Key schützt als Übergangslösung vor späterer Entschlüsselung; Rosenpass ergänzt WireGuard um einen Post-Quanten-Schlüsselaustausch.

## Inventar

- Ohne Inventar keine Migration: Wo wird welche Kryptografie verwendet, in Protokollen, Bibliotheken, Hardware?
- Ein Cryptography Bill of Materials (CBOM, Teil von CycloneDX ab Version 1.6) hält das maschinenlesbar fest.
- Hardware-Sicherheitsmodule und Smartcards haben die längsten Austauschzyklen. Planen Sie sie zuerst.
