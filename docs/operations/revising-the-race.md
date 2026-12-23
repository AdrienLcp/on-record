# Revising the 2027 race

The race is a list revised by hand: the candidates at 10 % or more in the mean
of the first-round polls ended in the 30 days before the update
(`apps/web/src/features/parties/presidential-race.ts`, disclosed on the site
under the party chips). Revise it when the polls move, when a candidate
declares or withdraws, or when `pnpm race:polls` says the list differs.

## Read the polls — `pnpm race:polls`

Prerequisites: the network (fr.wikipedia.org, the page the site cites). It
writes nothing.

```powershell
pnpm race:polls
```

Expected: the revision of the page it read, one line per poll of the window,
each candidate's mean, highest first, then either `… is up to date` or what
the race file has to change: who enters, who leaves, each `pollAverage`,
`polls.count`, `polls.from`, `polls.to`, and the `updatedOn` to write.

`pnpm race:polls --until 2026-12-22 --revision 242557558` reads a past
revision as of a past day: this one gives the list of 22 December 2026 (Le
Pen 32.8, Mélenchon 18.3, Lisnard 16.4, Glucksmann 11.9 over 14 polls).

How a share is computed, and the conventions that make it reproduce the first
list, are in `docs/plans/14-presidential-candidates/polls.md`, section 3.

| Error                                                     | Fix                                                                                                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `the page has no first-round section: its layout changed` | Open the page: its headings moved. Adapt `firstRoundTablesOf` in `apps/web/scripts/first-round-polls.ts`.                                                                                         |
| `a row has … cells under … columns`, `… is not a figure`  | An editor broke a row, or the table took a new shape. Read an earlier revision (`--revision`, ids in the page's history); if the shape is there to stay, adapt the parser and add it to its test. |
| `a fieldwork period is not dated`                         | Same: the message quotes the cell.                                                                                                                                                                |
| `no poll ended in the window`                             | `--until` is before the first poll or far after the last.                                                                                                                                         |
| `fr.wikipedia.org answered …`                             | The site refused or is down: run it again later.                                                                                                                                                  |

## Apply it

1. `presidential-race.ts`: `CANDIDATES` (highest first), `polls`, `updatedOn`.
2. For a candidate who enters: their party in `PartyId`, its name in
   `dictionary-fr.ts` (`party.names`), its address token in
   `party-choice-search-value.ts`, the group its deputies vote in (`groupId`,
   read on the site's groups page) or `null` when no group votes for it, and
   `deputyId` when the candidate sits in the Assemblée.
3. For their page (`/candidats/<slug>`): the `slug`, which never changes once
   online, and where they sat. `closedLegislaturesId` and
   `europeanParliamentId` only take people listed in
   `packages/protocol/src/assembly/presidential-candidate-deputies.ts` and
   `packages/protocol/src/european-parliament/presidential-candidate-members.ts`:
   add the person there first, then `pnpm ingest` (after
   `pnpm european-parliament:freeze` for the second, see
   [Freezing the European Parliament](freezing-the-european-parliament.md)).
   `senateYearsNotRead` holds years in the Senate before October 2023; a
   candidate who sat there since needs the page extended first.
   A candidate who leaves the race loses their page: its address answers that
   nobody in the race bears that name.
4. The disclosure sentence (`party.readThroughGroups` in `dictionary-fr.ts`) names
   the parties read through an ally's group: rewrite it when one enters or
   leaves.
5. The tests that state the compared parties in order:
   `presidential-race.test.ts`, `party-comparison.test.ts`.
6. `pnpm validate`, look at the home page, at `/groupes` and at the new page, then `pnpm ship`.

Two judgements the script leaves to whoever revises:

- **A name tested by a handful of polls is a pollster's hypothesis, not a
  candidate.** The script says in how many polls of the window each name
  stands; the list keeps the people the polls test throughout.
- **The eve and the day of each round** (17 and 18 April, 1 and 2 May 2027):
  read article 11 of the law of 19 July 1977 on polls before revising the
  race on those days.
