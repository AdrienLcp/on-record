# 14 — Presidential candidates

**State: researched and decided on 22 December 2026; the race list is
revised, the sources are verified and the candidates' votes in the
Assemblée's 15th and 16th legislatures are a dataset. Their European
Parliament records and their pages are not built.** _Build plan_ below says
which session comes next.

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
| Assemblée, 15th and 16th (2017–2024) | Mélenchon, Roussel, Dupont-Aignan; earlier years of Le Pen, Attal and others | ingested as a dataset, no page    |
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
8. **The Congress vote of 4 March 2024** (abortion in the Constitution): not
   read, and the page says so. Its file has a shape of its own, the number 1
   like the 16th legislature's first scrutin, and no page on the Assemblée's
   site, when every other line of a record links to its official page. Taken
   while building session 2.
9. **No participation figure for a closed legislature.** The dataset holds
   the scrutins where the person has a ballot, not the ones they missed, so
   the page counts recorded votes and says how many were delegated or cast
   by group presidents. A third of the ballots of October 2020 to June 2021
   are delegated and the spring 2020 votes prove no presence: a ratio would
   read as attendance. Taken while building session 2; reopening it means
   ingestion also counts the scrutins held while the person sat.

## Build plan

One session per line, in this order: each needs the one before.

| #   | Session                     | Produces                                                                                             | State             |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | Sources                     | A section of `docs/data-sources.md` per source of decision 3; no code                                | done, 22 December |
| 2   | Earlier Assemblée records   | The candidates' own votes in the 15th and 16th legislatures, as a dataset, with its protocol type    | done, 22 December |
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
  not download them again. The Assemblée's two zips are asked for with their
  `ETag` each night and answer 304.

### Session 2 — what was built, and what session 4 reads

- **The dataset**: `assembly/closed-legislatures/<deputy id>.json`, one file
  a person (`ClosedLegislatureRecord` in
  `packages/protocol/src/assembly/closed-legislature-record.ts`, path in
  `datasetPaths.closedLegislatureRecord`). For each legislature the person
  sat in, oldest first: their seat periods, the groups their ballots are
  listed under (name, short name, colour) and their ballots, newest first.
  A ballot is a `RecordedBallot` with the scrutin's date, title, kind and
  outcome, the group it is listed under, and `isVoteByGroupPresidents`.
- **Measured**: 8 files, 2.3 MB. Le Pen 411 ballots in the 15th and 558 in
  the 16th; Mélenchon 1,016 in the 15th, 366 of them by delegation and 30
  marked as votes by group presidents. No ballot falls outside a seat
  period. The other six are in `docs/data-sources.md`.
- **The list of people** is
  `apps/ingest/src/domain/assembly-votes/presidential-candidate-deputies.ts`,
  one identifier a line; a listed person who sat in neither legislature
  fails the run. The candidate list session 4 writes for the web is the
  second reader of these identifiers: move the list to `packages/protocol`
  then, so a page cannot ask for a record ingestion did not write.
- **What the page says from this dataset**: how many ballots were cast by
  delegation; that the 30 solemn votes of spring 2020 were cast by each
  group's president and prove no presence; that only recorded votes are
  listed (decision 9); that the Congress vote is not there (decision 8);
  that the 15th's last scrutin is of 24 February 2022 and the 16th ended
  with the dissolution of 9 June 2024.
- A vote links to `/dyn/<legislature>/scrutins/<number>`, which
  `apps/web/src/features/sources/official-urls.ts` builds; it names no
  legislative file. Both zips are cited on the method page
  (`assembly-scrutins-15`, `assembly-scrutins-16`).

### Session 3 — what to build, from which files

Everything measured is in `docs/data-sources.md`, _European Parliament —
roll-call votes_: read it first.

- **From session 2**: the record to mirror is `ClosedLegislatureRecord`, a
  `RecordedBallot` carrying the vote's own facts; a zip too large for memory
  is read one file at a time (`visitJsonFiles`, as
  `readClosedLegislatureRecords` does in `ingest-service.ts`); and the
  download cache names a file after the last segment of its URL, so two
  files of the same name need a folder each.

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

- The Congress vote of 4 March 2024 is not read (decision 8).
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
