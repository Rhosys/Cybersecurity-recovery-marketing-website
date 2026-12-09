---
title: 'Post-quantum signatures for JWTs and access keys: ML-DSA in practice'
description: 'Which tokens and keys a quantum computer breaks, which it does not, and how to move JWTs and access keys to ML-DSA (FIPS 204) without breaking your clients.'
lang: en
slug: post-quantum-jwt-access-keys
key: pq-jwt
audience: companies
published: 2026-12-09
---

A JWT is as trustworthy as its signature. RS256 and ES256 rest on RSA and elliptic curves; a large enough quantum computer breaks both with Shor’s algorithm. Signing keys issued today for years belong on the migration plan. The best moment is an incident: every signing key gets replaced anyway.

## What is affected and what is not

- **Affected:** asymmetric signatures, i.e. `RS256`, `PS256`, `ES256` and `EdDSA`, plus `private_key_jwt` and client mTLS certificates.
- **Not affected:** HMAC-signed tokens (`HS256`) and symmetric API keys. Grover’s algorithm at most halves the effective strength; 256-bit keys remain sufficient. The risk here is how the secret is distributed, not the quantum computer.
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
- **Identifiers:** an IETF draft (draft-ietf-cose-dilithium) defines `ML-DSA-44`, `ML-DSA-65` and `ML-DSA-87` as `alg` values for JOSE and COSE. Check which libraries your issuers and verifiers already support.
- **No dual signing in compact form:** a compact JWS carries exactly one signature. The switch runs through parallel keys in the JWKS and verifiers that accept both algorithms during the transition.

## Migration path

1. **Inventory:** where are tokens signed, where verified, which `alg` values do verifiers accept? Check algorithm confusion and `alg: none` at the same time.
2. **Crypto agility:** read allowed `alg` and `kid` values from configuration, never from the token.
3. **Parallel run:** publish ML-DSA keys in the JWKS, update verifiers, then switch issuers, finally remove old keys.
4. **Access keys:** symmetric keys at 256 bits, rotation automated. Put asymmetric client credentials on the ML-DSA plan.
5. **After an incident:** rotate every signing key, block old `kid` values, revoke refresh tokens.

## Timeline

NIST published ML-DSA as FIPS 204 in August 2024. NIST draft IR 8547 plans to deprecate RSA and elliptic curves from 2030 and disallow them from 2035. The EU roadmap of June 2025 sets the start of the transition by the end of 2026 and completion for high-risk use cases by the end of 2030.
