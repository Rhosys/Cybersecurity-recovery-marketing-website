---
title: 'Prompt Injection und KI-Agenten mit zu vielen Rechten'
description: 'Liest ein Sprachmodell E-Mails, Tickets oder Webseiten, können darin versteckte Anweisungen seine Werkzeuge steuern. Angriffswege, Erkennung und eine Architektur für sichere KI-Agenten.'
lang: de
slug: prompt-injection-ki-agenten
key: ai-agents
audience: companies
published: 2026-12-09
---

Ein KI-Agent handelt mit den Rechten, die Sie ihm geben: Postfach lesen, Tickets ändern, Code ausführen, Zahlungen vorbereiten. Ein Sprachmodell unterscheidet nicht zuverlässig zwischen Ihren Anweisungen und Text, den es gerade verarbeitet. Prompt Injection steht deshalb an erster Stelle der OWASP Top 10 für LLM-Anwendungen (2025), zu viele Rechte («Excessive Agency») ebenfalls auf der Liste.

## Angriffswege

- **Direkt:** Jemand schreibt dem Assistenten Anweisungen, die Vorgaben aushebeln.
- **Indirekt:** Die Anweisung steckt in Inhalten, die der Agent verarbeitet: eine E-Mail, ein PDF, eine Webseite, ein Ticket, ein Kommentar im Code. Der Angreifer muss Ihr System nie berühren.
- **Exfiltration:** Das Modell wird angewiesen, Daten in eine URL zu packen, etwa als Markdown-Bild, das beim Anzeigen automatisch geladen wird.
- **Vergiftete Werkzeuge:** Beschreibungen von Werkzeugen, etwa von MCP-Servern, können selbst Anweisungen enthalten.
- **Abgeflossene Schlüssel:** API-Schlüssel für Modellanbieter in Repositories, Logs oder Prompts führen zu Missbrauch und Kosten.

## Architektur für sichere Agenten

- **Geringste Rechte pro Werkzeug:** eigene Identität für den Agenten, nie das Token eines Benutzers mit Vollzugriff.
- **Freigabe für Nebenwirkungen:** Senden, Löschen, Bezahlen und Berechtigungen ändern nur nach menschlicher Bestätigung.
- **Ausgehende Verbindungen begrenzen:** Allowlist für Ziele; keine externen Bilder oder Links aus Modellausgaben automatisch laden.
- **Geheimnisse ausserhalb des Kontexts:** Schlüssel nie in Prompts oder Werkzeugantworten.
- **Protokollierung:** Jeder Werkzeugaufruf mit Parametern und Ergebnis, aufbewahrt wie andere Sicherheitsprotokolle.
- **Vertrauenswürdige Quellen:** Nur geprüfte MCP-Server, Token-Scopes minimal, Updates kontrolliert.

## Wenn ein Agent missbraucht wurde

1. Tokens und API-Schlüssel des Agenten sofort widerrufen und neu ausstellen.
2. Protokolle der Werkzeugaufrufe und Konversationen sichern.
3. Die Quelle der Anweisung finden: welche E-Mail, welches Dokument, welche Seite.
4. Folgen prüfen: versandte Nachrichten, geänderte Berechtigungen, abgeflossene Daten.

Wir unterstützen Sie bei Eindämmung und Aufklärung: [Notfall melden](/de/notfall/).
