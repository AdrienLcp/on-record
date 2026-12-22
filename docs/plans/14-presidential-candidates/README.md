# 14 — Presidential candidates

**State: researched and decided on 22 December 2026; the race list is
revised and the sources are verified, the candidates' own records are not
built.** _Build plan_ below says which session comes next.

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
| Assemblée, 15th and 16th (2017–2024) | Mélenchon, Roussel, Dupont-Aignan; earlier years of Le Pen, Attal and others | not ingested, verified            |
| European Parliament roll calls       | Glucksmann (his only record); earlier years of Le Pen, Mélenchon; Philippot  | not ingested, verified from 2009  |
| Assemblée, 14th (2012–2017)          | Philippe, Bertrand; earlier years of Dupont-Aignan, Batho, Lassalle          | not ingested, dump seen           |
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
7. **The European Parliament before July 2009**: not read; the record starts
   in July 2009 and the page says so. Marine Le Pen's 2004–2009 term is
   published as PDF only, and a trial reading got 2 of her 463 positions
   wrong: a wrong vote on a candidate costs the reader more than a gap that
   is named. Reading the PDFs can be a step of its own once a parser checks
   itself against the totals each vote prints (`docs/data-sources.md`, _The
   6th term_).

## Build plan

One session per line, in this order: each needs the one before.

| #   | Session                     | Produces                                                                                             | State             |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | Sources                     | A section of `docs/data-sources.md` per source of decision 3; no code                                | done, 22 December |
| 2   | Earlier Assemblée records   | The candidates' own votes in the 15th and 16th legislatures, as a dataset, with its protocol type    | to do             |
| 3   | European Parliament records | The same record for a member of the European Parliament                                              | to do             |
| 4   | Candidate pages             | `/candidats` and `/candidats/<name>`, their skeletons, prerender, sitemap, links from the disclosure | to do             |
| 5   | Official list               | The Conseil constitutionnel's list in place of the race's rule, when it is published (by 26 March)   | to do             |

- **A vote of a closed legislature links to its page on the publisher's
  site.** on-record builds no scrutin page for the 15th and 16th: the deploy
  already weighs 576 MiB in 4 455 files with one legislature and three years
  of the Senate (limits in `docs/architecture.md`). The two dumps weigh
  125 MB unzipped for 8,522 scrutins; a candidate's own ballots are a few
  hundred to a thousand lines.
- Sessions 2 and 3 keep only the votes of the people who are or were
  candidates, read from whole dumps that never change: the nightly run must
  not download them again.

### Session 2 — what to build, from which files

Everything measured is in `docs/data-sources.md`, _Assemblée nationale — 15th
and 16th legislatures_: read it first.

- **Files**: `16/loi/scrutins/Scrutins.json.zip` (10.1 MB) and
  `15/loi/scrutins/Scrutins_XV.json.zip` (9.2 MB), frozen since 2024 and
  2022, downloaded once through `immutable-file-cache.ts` (`refresh.yml`
  keeps `.cache` between runs). Names, groups and mandates come from the
  AMO30 the run already reads: nothing else to download.
- **A schema for these two legislatures**: the 17th's refuses every file, for
  three differences the section lists. The Congress vote
  (`VTCGR5L16V1.json`) is read apart or left out; if left out, the page says
  so.
- **The record**: per person and legislature, a `RecordedBallot`
  (`packages/protocol/src/assembly/deputy-record.ts`) for each scrutin where
  they have a ballot, carrying what the scrutin index gives the 17th and no
  index gives here: date, title, type, outcome. The list of people is data,
  one identifier a line:
  `PA720614` Le Pen and `PA2150` Mélenchon for the race; Roussel `PA720692`,
  Dupont-Aignan `PA1206`, Attal `PA722190`, Batho `PA335999`, Becht
  `PA642935` and Lassalle `PA1838` sat too.
- **Two things the page must say, so the dataset must carry them**: a ballot
  cast by delegation (a third of Mélenchon's), and the 30 solemn votes of
  spring 2020 where each group's president voted for every member, which
  count as no one's presence.
- Each vote links to `/dyn/<legislature>/scrutins/<number>`, which
  `official-urls.ts` already builds. A vote names no legislative file here.

### Session 3 — what to build, from which files

Everything measured is in `docs/data-sources.md`, _European Parliament —
roll-call votes_: read it first.

- **One publisher, the Parliament itself**, so the citation is the only
  duty. HowTheyVote.eu and Parltrack would put the dataset under the Open
  Database License.
- **Since July 2019** (Glucksmann): the Open Data API, one JSON per sitting.
  The 9th term (257 MB) is read once; the 10th has its last weeks read again
  every night, because past sittings are published again.
- **July 2009 to July 2019** (Le Pen, Mélenchon, Philippot): one XML per
  sitting day under `/RegData/`, about 850 MB in 416 files, read once. The
  members are found by an internal number the section gives, checked for
  these three only.
- **Before July 2009** (Le Pen's first term): PDF only, not read (decision
  7). The record says it starts in July 2009.
- **What the page must say, so the dataset must carry it**: only part of the
  Parliament's votes are roll calls, so a text with no line is not an
  absence; a correction never changes the result.
- A vote links to its sitting day's PDF on the Parliament's site and gives
  its number in it: the Parliament has no page per vote.
- **The first read is heavy**: about 1.2 GB in 820 requests, two seconds
  apart as the Parliament asks, so half an hour. Keep what was read where a
  lost cache cannot make the nightly run do it again.

## Not done

- The rule behind the delegations of October 2020 to June 2021 in the
  Assemblée was not looked up (`docs/data-sources.md`).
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
