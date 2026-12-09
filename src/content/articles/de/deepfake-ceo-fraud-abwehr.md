---
title: 'Geklonte Stimmen, gefälschte Videocalls: technische Abwehr gegen KI-Betrug'
description: 'Wie Angreifer aus öffentlichen Aufnahmen die Stimme Ihrer Geschäftsleitung klonen, warum Schulung allein nicht reicht und welche Prozesse und Kontrollen Zahlungen schützen.'
lang: de
slug: deepfake-ceo-fraud-abwehr
key: ai-deepfake
audience: companies
published: 2026-12-09
sources:
  - publisher: 'CNN'
    title: 'Arup revealed as victim of $25 million deepfake scam involving Hong Kong employee'
    url: 'https://edition.cnn.com/2024/05/16/tech/arup-deepfake-scam-loss-hong-kong-intl-hnk/index.html'
    date: '2024-05-16'
    note: 'Fall Arup: rund 25 Millionen US-Dollar nach gefälschter Videokonferenz.'
  - publisher: 'Netzwoche'
    title: 'CEO-Fraud und betrügerische Gewinnspiele nehmen zu'
    url: 'https://www.netzwoche.ch/news/2025-05-06/ceo-fraud-und-betruegerische-gewinnspiele-nehmen-zu'
    date: '2025-05-06'
    note: 'BACS: stark gestiegene Fälle von CEO-Betrug im zweiten Halbjahr 2024.'
  - publisher: 'Microsoft Security Blog'
    title: 'From cookie theft to BEC: Attackers use AiTM phishing sites as entry point to further financial fraud'
    url: 'https://www.microsoft.com/en-us/security/blog/2022/07/12/from-cookie-theft-to-bec-attackers-use-aitm-phishing-sites-as-entry-point-to-further-financial-fraud/'
    date: '2022-07-12'
    note: 'AiTM-Phishing als Einstieg in BEC; phishing-resistente Anmeldung mit FIDO.'
  - publisher: 'IETF'
    title: 'RFC 7489: Domain-based Message Authentication, Reporting, and Conformance (DMARC)'
    url: 'https://www.rfc-editor.org/rfc/rfc7489'
    note: 'DMARC-Richtlinie p=reject.'
---

Anfang 2024 überwies ein Mitarbeiter des Ingenieurunternehmens Arup in Hongkong rund 25 Millionen US-Dollar, nachdem er in einer Videokonferenz scheinbar mit dem Finanzchef und mehreren Kollegen gesprochen hatte. Alle anderen Teilnehmenden waren Fälschungen. In der Schweiz meldete das BACS für das zweite Halbjahr 2024 stark gestiegene Fälle von CEO-Betrug. Mit KI wird dieser Betrug überzeugender, schneller und billiger.

## Wie der Angriff technisch funktioniert

- **Stimmklon:** Öffentlich verfügbare Aufnahmen dienen als Vorlage, etwa aus Interviews, Webinaren oder Sprachnachrichten.
- **Video:** Face-Swap in Videokonferenzen, oft mit schlechter Verbindung als Ausrede für Artefakte.
- **Kontext aus dem Postfach:** Die überzeugendsten Fälle kombinieren den Deepfake mit einem kompromittierten Postfach (Business E-Mail Compromise). Der Angreifer kennt laufende Projekte, Lieferanten und Tonfall.
- **Phishing ohne Fehler:** Sprachmodelle schreiben fehlerfreie, personalisierte Nachrichten in jeder Landessprache.

## Kontrollen, die wirken

- **Zahlungsprozess:** Rückruf über eine bekannte Nummer aus den Stammdaten, nie über eine Nummer aus der Nachricht. Vier-Augen-Prinzip ab einem festen Betrag. IBAN-Änderungen nur mit Wartefrist und separater Bestätigung.
- **Codewort:** Für Notfallanweisungen der Geschäftsleitung ein vereinbartes Codewort oder eine Rückfrage, die nur echte Beteiligte beantworten können.
- **E-Mail-Authentisierung:** SPF, DKIM und DMARC mit `p=reject`; Hinweis bei externen Absendern; Überwachung von Lookalike-Domains.
- **Phishing-resistente Anmeldung:** FIDO2-Schlüssel oder Passkeys verhindern Adversary-in-the-Middle-Phishing, das Angreifern die Postfächer liefert.
- **Meetings:** Externe Teilnehmende kennzeichnen, Lobby aktivieren, keine Freigaben in Calls.

## Wenn es passiert ist

1. Sofort die Bank anrufen und den Zahlungsrückruf verlangen. Je früher, desto besser die Chance.
2. Postfach prüfen: Weiterleitungsregeln, neue Anmeldungen, OAuth-Freigaben. Oft ist der Deepfake nur der sichtbare Teil eines BEC-Falls.
3. Beweise sichern: Aufzeichnungen, Anruflisten, E-Mails im Original.
4. Strafanzeige bei der Kantonspolizei.

Siehe auch: [Business E-Mail Compromise](/de/vorfaelle/business-email-compromise/) und den [Notfallkoffer](/de/notfallkoffer/).
