---
title: 'Post-quantum signatures for JWTs and access keys: ML-DSA in practice'
description: 'Which tokens and keys a quantum computer breaks, which it does not, and how to move JWTs and access keys to ML-DSA (FIPS 204) without breaking your clients.'
lang: en
slug: post-quantum-jwt-access-keys
key: pq-jwt
audience: companies
published: 2026-12-09
sources:
  - publisher: 'NIST'
    title: 'NIST Releases First 3 Finalized Post-Quantum Encryption Standards'
    url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards'
    date: '2024-08-13'
    note: 'Publication of FIPS 203, 204 and 205 in August 2024.'
  - publisher: 'NIST'
    title: 'FIPS 204: Module-Lattice-Based Digital Signature Standard'
    url: 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf'
    date: '2024-08'
    note: 'Key and signature sizes of ML-DSA-44, -65 and -87.'
  - publisher: 'NIST'
    title: 'IR 8547 (Initial Public Draft): Transition to Post-Quantum Cryptography Standards'
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.8547.ipd.pdf'
    date: '2024-11'
    note: 'RSA and elliptic curves deprecated from 2030 and disallowed from 2035; symmetric algorithms of 128 bits and more remain adequate.'
  - publisher: 'Europäische Kommission'
    title: 'EU reinforces its cybersecurity with post-quantum cryptography'
    url: 'https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography'
    note: 'Start of the transition by the end of 2026, critical infrastructure no later than the end of 2030.'
  - publisher: 'IETF'
    title: 'RFC 9964: ML-DSA for JSON Object Signing and Encryption (JOSE) and CBOR Object Signing and Encryption (COSE)'
    url: 'https://www.rfc-editor.org/rfc/rfc9964'
    note: 'alg identifiers ML-DSA-44, ML-DSA-65 and ML-DSA-87.'
  - publisher: 'IETF'
    title: 'RFC 7515: JSON Web Signature (JWS)'
    url: 'https://www.rfc-editor.org/rfc/rfc7515'
    note: 'JWS Compact Serialization.'
  - publisher: 'IETF'
    title: 'RFC 7518: JSON Web Algorithms (JWA)'
    url: 'https://www.rfc-editor.org/rfc/rfc7518'
    note: 'ES256 signature of 64 octets.'
  - publisher: 'IETF'
    title: 'RFC 6265: HTTP State Management Mechanism'
    url: 'https://www.rfc-editor.org/rfc/rfc6265'
    note: 'Browsers support cookies of at least 4,096 bytes.'
  - publisher: 'nginx'
    title: 'Module ngx_http_core_module'
    url: 'https://nginx.org/en/docs/http/ngx_http_core_module.html'
    note: 'Default large_client_header_buffers 4 8k.'
  - publisher: 'Apache'
    title: 'Apache Core Features: LimitRequestFieldSize'
    url: 'https://httpd.apache.org/docs/2.4/mod/core.html'
    note: 'Default LimitRequestFieldSize 8190.'
---

A JWT is as trustworthy as its signature. RS256 and ES256 rest on RSA and elliptic curves; a large enough quantum computer breaks both with Shor’s algorithm. Signing keys issued today for years belong on the migration plan. The best moment is an incident: every signing key gets replaced anyway.

## What is affected and what is not

- **Affected:** asymmetric signatures, i.e. `RS256`, `PS256`, `ES256` and `EdDSA`, plus `private_key_jwt` and client mTLS certificates.
- **Not affected:** HMAC-signed tokens (`HS256`) and symmetric API keys. According to NIST, symmetric algorithms with at least 128 bits of security remain adequate against known quantum attacks; a 256-bit secret has margin. The risk here is how the secret is distributed, not the quantum computer.
- **Priority:** long-lived signing keys, long-lived refresh tokens, code signing and root certificates before short-lived access tokens.

## ML-DSA in numbers

| Scheme | NIST category | Public key | Signature |
| --- | --- | --- | --- |
| ML-DSA-44 | 2 | 1,312 bytes | 2,420 bytes |
| ML-DSA-65 | 3 | 1,952 bytes | 3,309 bytes |
| ML-DSA-87 | 5 | 2,592 bytes | 4,627 bytes |
| ES256 (today) | – | 64 bytes | 64 bytes |

## What it means for JWTs

- **Size:** an ML-DSA-44 signature is about 3.2 KB base64url-encoded; an ES256 signature is 86 characters. Cookies are limited to about 4 KB, and nginx and Apache limit a single header line to about 8 KB by default.
- **Identifiers:** RFC 9964 defines `ML-DSA-44`, `ML-DSA-65` and `ML-DSA-87` as `alg` values for JOSE and COSE. Check which libraries your issuers and verifiers already support.
- **No dual signing in compact form:** a compact JWS carries exactly one signature. The switch runs through parallel keys in the JWKS and verifiers that accept both algorithms during the transition.

## Migration path

1. **Inventory:** where are tokens signed, where verified, which `alg` values do verifiers accept? Check algorithm confusion and `alg: none` at the same time.
2. **Crypto agility:** read allowed `alg` and `kid` values from configuration, never from the token.
3. **Parallel run:** publish ML-DSA keys in the JWKS, update verifiers, then switch issuers, finally remove old keys.
4. **Access keys:** symmetric keys at 256 bits, rotation automated. Put asymmetric client credentials on the ML-DSA plan.
5. **After an incident:** rotate every signing key, block old `kid` values, revoke refresh tokens.

## Timeline

NIST published ML-DSA as FIPS 204 in August 2024. NIST draft IR 8547 plans to deprecate RSA and elliptic curves from 2030 and disallow them from 2035. The EU requires the transition to start by the end of 2026 and critical infrastructure to be protected by the end of 2030 at the latest.
