---
name: Rhosys Recovery
description: Cyber incident recovery for Switzerland and DACH. A printed timetable, punctual and ruled.
colors:
  paper: "#F7F6F2"
  paper-2: "#ECEAE3"
  ink: "#10212A"
  ink-2: "#4A5D66"
  rule: "#CDD3D3"
  rule-strong: "#10212A"
  petrol: "#203946"
  petrol-deep: "#17303C"
  petrol-2: "#305569"
  petrol-rule: "#35505D"
  on-petrol: "#E8EDEF"
  on-petrol-2: "#A9BCC5"
  sand: "#EFCF9C"
  alarm: "#B3361F"
  alarm-on-petrol: "#F08A6E"
  ok: "#2F7D5B"
  ok-on-petrol: "#7FC8A4"
typography:
  display: { fontFamily: "Ubuntu Sans Variable", fontWeight: 620, letterSpacing: "-0.028em", lineHeight: 1.02 }
  headline: { fontFamily: "Ubuntu Sans Variable", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.1 }
  body: { fontFamily: "Ubuntu Sans Variable", fontWeight: 400, lineHeight: 1.55 }
  time: { fontFamily: "Ubuntu Sans Mono Variable", fontWeight: 500, fontFeature: "tnum" }
  label: { fontFamily: "Ubuntu Sans Mono Variable", fontWeight: 500, letterSpacing: "0.08em", textTransform: uppercase }
---

# Design system

## North star: the Fahrplan

A Swiss timetable printed on warm paper, with one dark departure board.
Punctuality is the brand promise, so time is the primary typographic element:
tabular `T+hh:mm` stamps in a left column, rules between every row, figures
aligned. Rhosys' existing identity (petrol, sand, Ubuntu) carries over,
modernised: Ubuntu Sans and Ubuntu Sans Mono (2023 variable releases) replace
Ubuntu/Lato, and the sand accent moves from decoration to the board's
lettering.

## Colour

| Token | Hex | Use | Contrast |
|---|---|---|---|
| paper | `#F7F6F2` | Page ground | — |
| paper-2 | `#ECEAE3` | Alternate band, input fill | — |
| ink | `#10212A` | Text, strong rules | 15.25 on paper |
| ink-2 | `#4A5D66` | Secondary text. **Text floor on paper.** | 6.37 |
| petrol-2 | `#305569` | Links on paper | 7.39 |
| petrol | `#203946` | Board, header strip, footer, primary button | 11.19 |
| on-petrol | `#E8EDEF` | Text on petrol | 10.25 |
| on-petrol-2 | `#A9BCC5` | Secondary text on petrol. **Text floor on petrol.** | 6.16 |
| sand | `#EFCF9C` | Board lettering, times, focus ring, action on petrol | 8.11 on petrol |
| alarm | `#B3361F` | Errors, "attack ongoing" dot. Never decorative. | 5.61 on paper |
| alarm-on-petrol | `#F08A6E` | The live dot on the board | 4.94 |
| ok | `#2F7D5B` | Verified email domain | 4.62 |

**The Board Rule.** Petrol appears as a *surface* once per viewport at most
(the departure board, the top strip, the footer). It is never a card colour.

**The Sand Rule.** Sand is lettering on petrol, the focus ring, or a
highlighter behind ink. Never sand text on paper (1.4:1).

**The Alarm Rule.** Alarm red marks a state (error, ongoing attack). If it
appears twice in a viewport, something is wrong.

## Type

- **Ubuntu Sans Variable** for everything that is read.
- **Ubuntu Sans Mono Variable** for times, case numbers, section numbers,
  labels and figures in tables. Always `font-variant-numeric: tabular-nums`.
- Display `clamp(2.5rem, 6.2vw, 5.4rem)`, headline
  `clamp(1.7rem, 3.4vw, 2.75rem)`, body `1.0625rem` (17px) on 16px root.
- Swiss conventions in German: `ss`, « », `’` thousands separator,
  `CHF 100’000`, `24 Stunden`, `innert`.

## Layout

12-column grid, `max-width: 78rem`, gutter `clamp(1rem, 2.5vw, 2rem)`.
Sections are a 3-column **rail** (number + label, mono) and a 9-column body.
Prose caps at 66ch. Below 860px the rail becomes a label above the section.

Every section is separated by a full-width 1px `rule`. Tables are ruled
horizontally only. No boxes around text, no shadows, no rounded cards. Radius
is `2px` on inputs and buttons, `0` elsewhere.

## Components

- **Strip**: petrol bar above the header with the desk address. Always there.
- **Board**: petrol panel, sand mono times, on-petrol text, one blinking
  alarm dot labelled "desk open" (respects `prefers-reduced-motion`).
- **Rail section**: `01 — Label` in mono on the left, content right.
- **Timetable**: `time | event | deliverable` rows with rules.
- **Triage table**: incident | first sign | first move | link.
- **Intake**: one-field (hero) and full (emergency page). Email domain is
  checked for MX on blur; result shown inline with `ok` or `alarm`.
- **Source note**: superscript numbers in copy, numbered sources list below.

## Motion

None, except the desk dot (opacity pulse, 2s) and a 120ms colour transition on
interactive elements. Everything is off under `prefers-reduced-motion`.

## Rules that keep it from looking generated

1. No icons. Use words, numbers and rules.
2. No gradient, glow, blur, glass or blob.
3. No three-up feature cards. Comparisons are tables; sequences are timetables.
4. No centred hero. Flush-left, ragged-right.
5. No stock imagery, no illustrations of hackers, locks, shields or globes.
6. Every number is either a time or has a source.
