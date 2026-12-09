---
title: 'Geklonte Stimmen, gefälschte Videocalls: technische Abwehr gegen KI-Betrug'
description: 'Wie Angreifer mit wenigen Sekunden Audio die Stimme Ihrer Geschäftsleitung klonen, warum Schulung allein nicht reicht und welche Prozesse und Kontrollen Zahlungen schützen.'
lang: de
slug: deepfake-ceo-fraud-abwehr
key: ai-deepfake
audience: companies
published: 2026-12-09
---

Anfang 2024 überwies ein Mitarbeiter des Ingenieurunternehmens Arup in Hongkong rund 25 Millionen US-Dollar, nachdem er in einer Videokonferenz scheinbar mit dem Finanzchef und mehreren Kollegen gesprochen hatte. Alle anderen Teilnehmenden waren Fälschungen. In der Schweiz verzeichnet das BACS seit Jahren steigende Meldungen zu CEO-Betrug. Mit KI wird dieser Betrug überzeugender, schneller und billiger.

## Wie der Angriff technisch funktioniert

- **Stimmklon:** Wenige Sekunden öffentlich verfügbares Audio genügen, etwa aus Interviews, Webinaren oder Sprachnachrichten. Echtzeit-Stimmkonversion erlaubt Telefonate mit der geklonten Stimme.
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
