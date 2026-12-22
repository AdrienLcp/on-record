# 14 — Presidential candidates

**State: researched on 22 December 2026, nothing built.** The scope is
Adrien's to choose (_Decisions_ below); the build plan is written once he has.

**Reading this step.** This file is enough to decide. The three notes beside
it hold the sources behind each line and are opened only for the part being
worked on: `calendar.md` (dates), `polls.md` (the race), `candidates.md`
(every person and their seats).

## Goal

Before the 2027 presidential election, show what each candidate did on the
record themselves — their own votes — beside what the site already shows of
their party's group.

## Calendar

| Event                                            | Date                 | Status                                 |
| ------------------------------------------------ | -------------------- | -------------------------------------- |
| First round, second round                        | 18 April, 2 May 2027 | announced 1 July 2026, not yet decreed |
| Sponsorships open (convocation decree published) | by 7 February 2027   | derived from the law                   |
| Sponsorships close                               | 12 March 2027, 18:00 | derived                                |
| Official list of candidates                      | by 26 March 2027     | derived                                |
| Official campaign opens                          | 5 April 2027         | derived                                |

- The dates have been under a new consultation since 9 December 2026 (press
  only). The one legal alternative is 11 and 25 April, which moves every line
  a week earlier.
- Sponsorships are published by the Conseil constitutionnel twice a week
  while they come in, then in full. The 2022 files are public domain. A bill
  that would make them confidential (Assemblée n° 3114) is tabled, not
  examined.

## The race has moved, and its model no longer holds it

`presidential-race.ts` still shows the list of 22 October. The same rule
(10 % or more in the mean of the window's polls) applied to the polls since
then:

| Window                        | Polls | RN   | LFI  | Nouvelle Énergie | PS / Place publique | Horizons |
| ----------------------------- | ----- | ---- | ---- | ---------------- | ------------------- | -------- |
| The list online (12–22 Oct)   | 8     | 35.0 | 16.1 | 6.3              | 13.8                | 13.9     |
| Fieldwork since 22 November   | 14    | 32.8 | 18.3 | 16.4             | 11.9                | 9.0      |
| Fieldwork wholly in December  | 9     | 32.8 | 18.5 | 18.0             | 12.3                | 8.8      |
| Since 13 December (Tondelier) | 3     | 32.2 | 19.4 | 18.4             | 11.9                | 8.1      |

- **Nouvelle Énergie (David Lisnard) enters** in every window, and
  **Horizons leaves** in every window that starts after mid-November.
  Renaissance and LR are at 3 to 4 %.
- **The model cannot take Nouvelle Énergie.** A race party speaks through the
  group its deputies vote in (`RaceParty.groupId`). Nouvelle Énergie has no
  group, and Lisnard never sat in a parliament. The Droite Républicaine group
  is LR's, and LR has its own candidate.
- So the file is **not revised**: dropping Horizons without adding the
  candidate polled at 18 % would make the disclosure false. Decision 1.

## Who has a record, and where

December mean by the site's rule; "—" where no December poll tests the
person. Seats in bold are on on-record today.

| Candidate             | Dec. polls | Seats held                                                                                    |
| --------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| Marine Le Pen         | 32.8       | **Assemblée 17th**, 15th, 16th · European Parliament 2004–2017                                |
| Jean-Luc Mélenchon    | 18.5       | Assemblée 15th · European Parliament 2009–2017 · Senate 1986–2000, 2004–2010                  |
| David Lisnard         | 18.0       | never sat                                                                                     |
| Raphaël Glucksmann    | 12.3       | European Parliament since 2019, sitting                                                       |
| Édouard Philippe      | 8.8        | Assemblée 14th (and three months of the 13th)                                                 |
| Gabriel Attal         | 3.5        | **Assemblée 17th**, 15th (to 2018), 16th (one month)                                          |
| Éric Zemmour          | 3.5        | never sat                                                                                     |
| Bruno Retailleau      | 3.0        | **Senate since October 2023** (out October 2024 to November 2025), 2004–2023 · Assemblée 10th |
| Dominique de Villepin | 2.1        | never sat                                                                                     |
| Fabien Roussel        | 1.9        | Assemblée 15th, 16th                                                                          |
| Nicolas Dupont-Aignan | 1.7        | Assemblée 11th to 16th                                                                        |
| Teddy Riner           | 1.3        | never sat                                                                                     |
| Natacha Polony        | 1.1        | never sat                                                                                     |
| Nathalie Arthaud      | 0.9        | never sat                                                                                     |
| François Asselineau   | —          | never sat                                                                                     |
| Delphine Batho        | not polled | **Assemblée 17th**, 13th to 16th                                                              |
| Olivier Becht         | not polled | **Assemblée 17th**, 15th, 16th                                                                |
| Xavier Bertrand       | not polled | Assemblée 12th to 14th; not formally declared                                                 |
| Florian Philippot     | not polled | European Parliament 2014–2019                                                                 |
| Jean Lassalle         | not polled | Assemblée 12th to 15th                                                                        |

Nineteen more declared candidates never sat (`candidates.md`, section 2).
"Never sat" is an absence check, weakest for the minor candidates.

**Of the four above 10 %, one has a page today.** What each source would add:

| Source                               | Gives a record to                                                            | State                             |
| ------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------- |
| Assemblée, 17th legislature          | Le Pen, Attal, Batho, Becht                                                  | ingested                          |
| Senate since October 2023            | Retailleau                                                                   | ingested                          |
| Assemblée, 15th and 16th (2017–2024) | Mélenchon, Roussel, Dupont-Aignan; earlier years of Le Pen, Attal and others | not ingested, source not verified |
| European Parliament roll calls       | Glucksmann (his only record); earlier years of Le Pen, Mélenchon; Philippot  | not ingested, source not verified |
| Assemblée, 14th (2012–2017)          | Philippe, Bertrand; earlier years of Dupont-Aignan, Batho, Lassalle          | not ingested, source not verified |
| Senate before October 2023           | Retailleau 2004–2023, Mélenchon                                              | not ingested, source not verified |
| Assemblée, 13th and earlier          | earlier years of Dupont-Aignan, Bertrand, Lassalle, Retailleau               | not ingested, source not verified |
| None                                 | Lisnard, Zemmour, Villepin, Riner, Polony, Arthaud, Asselineau and 19 others | no parliamentary vote exists      |

## Decisions

1. **How the race is chosen and drawn.** The rule now names a party with no
   group. Either the race becomes a list of candidates, each with their own
   record and their party's group where one exists, and a plain statement
   where neither does; or it stays parties-through-groups and Nouvelle
   Énergie is named in the disclosure with nothing to compare; or the list
   waits for the official one. A fixed window (the polls of the last 30 days)
   would stop the window from being a choice at each revision.
2. **Who counts as a candidate before the official list** (principle 7): the
   race's threshold (4 people today), everyone the polls test (15), everyone
   declared (39), or the official list only (by 26 March).
3. **How far the sources go.** Today's datasets cover Le Pen, Attal and
   Retailleau. The Assemblée's 15th and 16th legislatures and the European
   Parliament would cover every candidate above 10 % who ever sat; the 14th
   adds Philippe. A candidate who never sat gets a page that says so, or none.
4. **Where it lives**: a page per candidate, a section of the home comparison,
   or the deputy and senator pages reached from the race.
5. **Sponsorships as a second source**: who each deputy and senator sponsored,
   on the pages that exist, as the Conseil constitutionnel publishes them in
   February and March.
6. **The date to be online by**: the official list (26 March) or the opening
   of the campaign (5 April).

## Not done

- **The sources of decision 3 are not verified.** For each line marked so:
  does the open data exist, in what format, over what period, under what
  licence, and how does an absence appear. `docs/data-sources.md` only says
  the Assemblée publishes one repository per legislature, and
  `docs/product.md` names HowTheyVote.eu for the European Parliament. Each
  source chosen gets its section in `docs/data-sources.md` before its
  ingestion code.
- The convocation decree: check it when it is published, it fixes the dates.
- Polls and events after 17 December 2026.

## How to verify, once built

- `pnpm validate`; `pnpm lighthouse` after `pnpm build`.
- Every new figure opens the list of votes it counts; every new page cites
  its official source.
- The new pages are prerendered and in the sitemap
  (`apps/web/src/infrastructure/router/prerendered-pages.ts`).
- The editorial principles are the review (`docs/product.md`): attendance in
  another parliament is the same trap as absence in the Assemblée.
