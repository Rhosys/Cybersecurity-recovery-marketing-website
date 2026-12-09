---
title: 'Post-Quanten-Signaturen für JWTs und Zugangsschlüssel: ML-DSA in der Praxis'
description: 'Welche Token und Schlüssel ein Quantencomputer bricht, welche nicht, und wie Sie JWTs und Zugangsschlüssel auf ML-DSA (FIPS 204) umstellen, ohne Ihre Clients zu brechen.'
lang: de
slug: post-quanten-jwt-zugangsschluessel
key: pq-jwt
audience: companies
published: 2026-12-09
---

Ein JWT ist so vertrauenswürdig wie seine Signatur. RS256 und ES256 beruhen auf RSA und elliptischen Kurven; beide bricht ein ausreichend grosser Quantencomputer mit dem Shor-Algorithmus. Signaturschlüssel, die heute für Jahre ausgestellt werden, gehören deshalb auf den Migrationsplan. Der beste Zeitpunkt ist ein Vorfall: Dann werden alle Signaturschlüssel ohnehin ersetzt.

## Was betroffen ist und was nicht

- **Betroffen:** asymmetrische Signaturen, also `RS256`, `PS256`, `ES256` und `EdDSA`, dazu `private_key_jwt` und mTLS-Zertifikate für Clients.
- **Nicht betroffen:** HMAC-signierte Token (`HS256`) und symmetrische API-Schlüssel. Der Grover-Algorithmus halbiert die effektive Stärke höchstens; 256-Bit-Schlüssel bleiben ausreichend. Das Risiko liegt hier in der Verteilung des Geheimnisses, nicht beim Quantencomputer.
- **Priorität:** langlebige Signaturschlüssel, Refresh Tokens mit langer Laufzeit, Code-Signing und Root-Zertifikate vor kurzlebigen Access Tokens.

## ML-DSA in Zahlen

| Verfahren | NIST-Kategorie | Public Key | Signatur |
| --- | --- | --- | --- |
| ML-DSA-44 | 2 | 1312 Bytes | 2420 Bytes |
| ML-DSA-65 | 3 | 1952 Bytes | 3309 Bytes |
| ML-DSA-87 | 5 | 2592 Bytes | 4627 Bytes |
| ES256 (heute) | – | 64 Bytes | 64 Bytes |

## Was das für JWTs bedeutet

- **Grösse:** Eine ML-DSA-44-Signatur ist base64url-kodiert rund 3,2 KB lang, eine ES256-Signatur 86 Zeichen. Cookies sind auf rund 4 KB begrenzt, nginx und Apache begrenzen einzelne Header-Zeilen standardmässig auf rund 8 KB.
- **Bezeichner:** Ein IETF-Entwurf (draft-ietf-cose-dilithium) definiert `ML-DSA-44`, `ML-DSA-65` und `ML-DSA-87` als `alg` für JOSE und COSE. Prüfen Sie, welche Bibliotheken Ihre Aussteller und Prüfer schon unterstützen.
- **Kein Dual-Signing im Compact-Format:** Ein kompaktes JWS trägt genau eine Signatur. Der Wechsel läuft über parallele Schlüssel im JWKS und Prüfer, die während der Übergangszeit beide Algorithmen akzeptieren.

## Migrationspfad

1. **Inventar:** Wo werden Token signiert, wo geprüft, welche `alg`-Werte akzeptieren die Prüfer? Algorithmus-Verwechslung und `alg: none` gleich mitprüfen.
2. **Krypto-Agilität:** Erlaubte `alg`- und `kid`-Werte aus der Konfiguration lesen, nie aus dem Token.
3. **Parallelbetrieb:** ML-DSA-Schlüssel im JWKS veröffentlichen, Prüfer aktualisieren, dann Aussteller umstellen, zuletzt alte Schlüssel entfernen.
4. **Zugangsschlüssel:** Symmetrische Schlüssel auf 256 Bit, Rotation automatisieren. Asymmetrische Client-Credentials in die ML-DSA-Planung aufnehmen.
5. **Nach einem Vorfall:** Alle Signaturschlüssel rotieren, alte `kid` sperren, Refresh Tokens widerrufen.

## Zeitplan

NIST hat ML-DSA im August 2024 als FIPS 204 veröffentlicht. Der NIST-Entwurf IR 8547 sieht vor, RSA und elliptische Kurven ab 2030 als veraltet einzustufen und ab 2035 nicht mehr zuzulassen. Der Fahrplan der EU vom Juni 2025 nennt den Beginn der Umstellung bis Ende 2026 und den Abschluss für Hochrisiko-Anwendungen bis Ende 2030.
