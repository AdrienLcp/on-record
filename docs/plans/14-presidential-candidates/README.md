# 14 — Presidential candidates

**State: researched and decided on 22 December 2026; the race list is
revised, the candidates' own records are not built.** _Build plan_ below
says which session comes next.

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

## The race is a list of candidates

Decided and shipped on 22 December 2026: `presidential-race.ts` lists the
candidates at 10 % or more in the mean of the polls ended in the 30 days
before the update, and the disclosure names each of them.

| Candidate          | Party            | Mean of the 14 polls | Read through                      |
| ------------------ | ---------------- | -------------------- | --------------------------------- |
| Marine Le Pen      | RN               | 32.8                 | the RN group, and her deputy page |
| Jean-Luc Mélenchon | LFI              | 18.3                 | the LFI-NFP group                 |
| David Lisnard      | Nouvelle Énergie | 16.4                 | nothing: no group, no seat        |
| Raphaël Glucksmann | Place publique   | 11.9                 | the SOC group                     |

- Horizons (9.0) left the list; Renaissance and LR are at 4 %.
- The comparison, the filter and the guided path still read **parties
  through groups**: a group's votes are not a person's, so no column bears a
  candidate's name. Nouvelle Énergie has no column, and the disclosure says
  why.
- On the home comparison, Nouvelle Énergie keeps a chip that cannot be
  pressed and reads _aucun vote_.
- A revision starts with `pnpm race:polls`, which reads the polls and says
  what the file has to change (`docs/operations/revising-the-race.md`);
  `polls.md`, section 3, holds the conventions of the computation.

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

All taken on 22 December 2026. The first is Adrien's; he left the others to
Claude (« fais au mieux »), so each states what it gives the reader and can be
reopened.

1. **How the race is chosen and drawn**: a list of candidates on a fixed
   window of 30 days (above).
2. **Who counts as a candidate** (principle 7): the race's rule until the
   Conseil constitutionnel publishes its list (by 26 March 2027), then that
   list. One disclosed rule, and no second list of on-record's own. Sources
   are ingested whole, never person by person, so an official candidate who
   sat needs no new source.
3. **How far the sources go**: the Assemblée's 15th and 16th legislatures and
   the European Parliament. With them every candidate of the race who ever
   sat shows their own votes (Mélenchon, Glucksmann, Le Pen's earlier years);
   without them the pages would show one record out of four. The 14th
   legislature and the Senate before October 2023 wait for an official
   candidate who needs them. A candidate who never sat gets a page that says
   so.
4. **Where it lives**: a page per candidate (`/candidats/<name>`) and their
   list (`/candidats`), reached from the names in the race's disclosure and
   from the navigation. A name is what people search before a vote, and
   Mélenchon and Glucksmann have no deputy page to stand on. The home stays
   the comparison.
5. **Sponsorships as a second source**: yes, as a step of their own (15) once
   the candidate pages are online, built on the 2022 files and switched on
   when the 2027 lists come out in February.
6. **The date to be online by**: the race's candidates by 31 January 2027,
   before sponsorships open; the official list replaces the rule within two
   days of its publication.

## Build plan

One session per line, in this order: each needs the one before.

| #   | Session                     | Produces                                                                                             | State |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ----- |
| 1   | Sources                     | A section of `docs/data-sources.md` per source of decision 3, answering _Not done_ below; no code    | to do |
| 2   | Earlier Assemblée records   | The candidates' own votes in the 15th and 16th legislatures, as a dataset, with its protocol type    | to do |
| 3   | European Parliament records | The same record for a member of the European Parliament                                              | to do |
| 4   | Candidate pages             | `/candidats` and `/candidats/<name>`, their skeletons, prerender, sitemap, links from the disclosure | to do |
| 5   | Official list               | The Conseil constitutionnel's list in place of the race's rule, when it is published (by 26 March)   | to do |

- **A vote of a closed legislature links to its page on the publisher's
  site.** on-record builds no scrutin page for the 15th and 16th: the deploy
  already weighs 576 MiB in 4 455 files with one legislature and three years
  of the Senate (limits in `docs/architecture.md`). Session 1 measures what
  the two dumps weigh.
- Sessions 2 and 3 keep only the votes of the people who are or were
  candidates, read from whole dumps that never change: the nightly run must
  not download them again.

## Not done

- **The sources of decision 3 are not verified** (session 1). For the
  Assemblée's 15th and 16th legislatures and the European Parliament: does
  the open data exist, at what address, in what format and size, over what
  period, under what licence, does a person keep one identifier across
  mandates, and how does an absence appear. `docs/data-sources.md` only says
  the Assemblée publishes one repository per legislature, and
  `docs/product.md` names HowTheyVote.eu for the European Parliament. Each
  source chosen gets its section in `docs/data-sources.md` before its
  ingestion code.
- The convocation decree: check it when it is published, it fixes the dates.
- Polls and events after 17 December 2026: `pnpm race:polls`.

## How to verify, once built

- `pnpm validate`; `pnpm lighthouse` after `pnpm build`.
- Every new figure opens the list of votes it counts; every new page cites
  its official source.
- The new pages are prerendered and in the sitemap
  (`apps/web/src/infrastructure/router/prerendered-pages.ts`).
- The editorial principles are the review (`docs/product.md`): attendance in
  another parliament is the same trap as absence in the Assemblée.
