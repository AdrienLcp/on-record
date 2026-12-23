# 14 — Presidential candidates

**State: researched and decided on 22 December 2026; the race list is
revised, the sources are verified, and the candidates' votes in the
Assemblée's 15th and 16th legislatures and in the European Parliament since
July 2009 are datasets, shown on a page per candidate.** _Build plan_ below says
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
| European Parliament roll calls       | Glucksmann (his only record); earlier years of Le Pen, Mélenchon; Philippot  | a dataset from July 2009, no page |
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
10. **No participation figure at the European Parliament either, no outcome
    and no group on a ballot.** Names are recorded on part of the votes
    only, so a text with no line is not an absence, and a ratio over roll
    calls would read as one. The API names a vote's voters without their
    group, and the files of 2009–2019 print no outcome; the line links to
    the day's document, which prints both. Taken while building session 3.
11. **A vote is given the title of its text only when the Parliament's own
    files tie the two**, never by resemblance: 97 % of the ballots of
    2009–2019, 80 % of 2019–2024, all since. The others show the vote's own
    label (« A9-0036/2021 - Markus Ferber - Am 23 »). A wrong title on a
    candidate's vote costs more than a terse one. Session 3.
12. **The terms that ended are read once and their extract is committed**
    (`closed-term-ballots.json.gz`, 0.8 MB): 1.1 GB and three hours of
    requests that a lost CI cache would start again, at a publisher that
    asks for two seconds between requests. The nightly run reads the running
    term only. Session 3; reopening it means storing the extract outside
    the repository.
13. **The XML files of 2009–2019 are downloaded with curl, under its own
    name.** The Parliament's file server answers 403 to Node's `fetch` and
    200 to curl; the site sends no borrowed client name to get through a
    filter. If the server ever refuses curl too, the answer is to ask the
    Parliament, since the frozen extract no longer needs it. Session 3.

## Build plan

One session per line, in this order: each needs the one before.

| #   | Session                     | Produces                                                                                             | State             |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | Sources                     | A section of `docs/data-sources.md` per source of decision 3; no code                                | done, 22 December |
| 2   | Earlier Assemblée records   | The candidates' own votes in the 15th and 16th legislatures, as a dataset, with its protocol type    | done, 22 December |
| 3   | European Parliament records | The same record for a member of the European Parliament                                              | done, 22 December |
| 4   | Candidate pages             | `/candidats` and `/candidats/<name>`, their skeletons, prerender, sitemap, links from the disclosure | done, 23 December |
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
  `ETag` each night and answer 304; the European Parliament's closed terms
  are frozen in the repository (decision 12).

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
  `packages/protocol/src/assembly/presidential-candidate-deputies.ts`, one
  identifier a line; a listed person who sat in neither legislature fails
  the run. The race file's identifiers are typed by it, so a page cannot ask
  for a record ingestion did not write.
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

### Session 3 — what was built, and what session 4 reads

Everything measured is in `docs/data-sources.md`, _European Parliament —
roll-call votes_ (_How it is read_, _What ingestion found_).

- **The dataset**: `european-parliament/members/<member number>.json`, one
  file a person (`EuropeanParliamentRecord` in
  `packages/protocol/src/european-parliament/member-record.ts`, path in
  `datasetPaths.europeanParliamentRecord`). For each term the person sat in
  since July 2009, oldest first: their seat periods and their ballots,
  newest first. A `RollCallBallot` has the vote's date, its `number` in the
  day's document, its own label (`title`), the French title of the text
  when the files tie it (`subject`, else `null`), the position, and the
  position declared afterwards (`correction`).
- **Measured**: 4 files, 12.4 MB. Le Pen 4,684 ballots in the 7th term and
  4,151 in the 8th; Mélenchon 4,969 and 4,424; Philippot 7,621 in the 8th;
  Glucksmann 18,559 in the 9th and 5,702 in the running one. No ballot
  falls outside a seat period.
- **Glucksmann's file weighs 6.3 MB** and grows each session week: the page
  reads it as the route's other heavy datasets are read, never awaited, and
  a split by term is the first thing to try if the page is slow.
- **The list of people** is
  `packages/protocol/src/european-parliament/presidential-candidate-members.ts`:
  the public number, and for a member who sat before July 2019 the internal
  number of the XML files. A change to it needs `pnpm european-parliament:freeze`
  (`docs/operations/freezing-the-european-parliament.md`).
- **What the page says from this dataset**:
  - names are recorded on part of the votes only, so the page counts
    recorded votes and shows no participation figure (decision 10);
  - Marine Le Pen's record starts in July 2009: `termsNotRead` holds her
    2004–2009 term, which the page names (decision 7);
  - a correction never changes a vote's result, and none is published by
    member before July 2019 (`hasCorrections` is false on those terms);
  - a ballot without `subject` shows its label alone (decision 11), and
    749 of Glucksmann's labels are in English (`titleLanguage`, to set
    `lang` on the element).
- **A vote links to its sitting day's document** on the Parliament's site,
  where it bears the ballot's `number`; `official-urls.ts` builds the
  address from the term and the date:
  `https://www.europarl.europa.eu/RegData/seance_pleniere/proces_verbal/<yyyy>/<mm-dd>/liste_presence/P<term>_PV(<yyyy>)<mm-dd>(RCV)_XC.pdf`
  until September 2023, ending `_FR.pdf` from the sitting of 2 October 2023.
- **Citation**: both sources are on the method page
  (`european-parliament-votes`, CC BY 4.0;
  `european-parliament-roll-call-files`, the Parliament's legal notice),
  and its licence paragraph names the Parliament. A candidate's page cites
  « © Union européenne – Source : Parlement européen » with its votes.
- **The nightly run** asks the Parliament for about thirty files, two
  seconds apart; its first run in CI read the whole running term, about
  270 files, in 19 minutes (22 December).

### Session 4 — what was built

- **`/candidats`**: the race's candidates in its order, each with their
  party and the parliaments whose votes the site reads, then the criterion
  of the race and the note that this is not the official list.
- **`/candidats/<slug>`** (`apps/web/src/features/candidate-pages/`): one
  seat at a time, latest first, named in the address (`?mandat=`). The aside lists every parliamentary seat,
  those whose votes are not read included (Le Pen's 2004–2009 term,
  Mélenchon's years in the Senate), and what the party has in the Assemblée,
  said to be its deputies' votes and not the candidate's. The current
  legislature stays on the deputy page, which the aside links to.
- **The notes** (_Comment lire ces votes_) say everything the session 2 and
  3 blocks ask for; the ballots by delegation and by group presidents are
  counts that open the filtered list.
- **A candidate who never sat** (Lisnard) has a page that says on-record
  found no seat, so no vote exists.
- **The names in the race's disclosure** lead to these pages, Le Pen's
  included; the header has a seventh section, _Candidats_.
- **Not built**: a senator's votes on a candidate page. An official candidate
  who sat in the Senate since October 2023 needs it.

## Not done

- The Congress vote of 4 March 2024 is not read (decision 8).
- The rule behind the delegations of October 2020 to June 2021 in the
  Assemblée was not looked up (`docs/data-sources.md`).
- The European Parliament before July 2009 is not read (decision 7), and the
  9th term's XML files, which could give more ballots of 2019–2024 the
  title of their text, were not tried.
- The licence of the Parliament's XML files of 2009–2019 asks that « the
  entire item is reproduced »: whether a member's votes taken out of them
  fit was not settled (`docs/data-sources.md`, _Where_).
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
