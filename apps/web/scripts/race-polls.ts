import { parseArgs } from 'node:util'

import { z } from 'zod'

import {
  exitOnHelp,
  exitWithError,
  printStep
} from '../../../scripts/operations/shell.ts'
import { PRESIDENTIAL_RACE } from '../src/features/parties/presidential-race.ts'
import { candidateMeansOf, firstRoundPollsEnded } from './first-round-polls.ts'

const SCOPE = 'race:polls'
const RACE_FILE = 'apps/web/src/features/parties/presidential-race.ts'

const USAGE = `pnpm race:polls — reads the first-round polls of the Wikipedia list the site
cites, applies the race's rule (each candidate's mean over the polls ended in
the window before the update, against the threshold) and says what
presidential-race.ts has to change. Run it before revising the race, whenever
the polls move.

Usage: pnpm race:polls [--until <YYYY-MM-DD>] [--revision <id>]

  --until <date>   the day of the update; today when left out
  --revision <id>  read that revision of the page instead of the latest
  -h, --help       this help

Needs the network (fr.wikipedia.org). Writes nothing: the race is revised by
hand in ${RACE_FILE}.
Exits 0 once the polls are read, whether or not the race is up to date, 1 when
the page cannot be read or holds something the script does not understand (it
names it), 2 on a bad option.
docs/operations/revising-the-race.md.`

exitOnHelp(USAGE)

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const exitOnBadOption = (message: string): never => {
  process.stderr.write(`${SCOPE}: ${message}\n${USAGE}\n`)
  process.exit(2)
}

const readOptions = () => {
  try {
    const { revision, until } = parseArgs({
      options: { revision: { type: 'string' }, until: { type: 'string' } }
    }).values

    return {
      revision,
      until: Temporal.PlainDate.from(until ?? Temporal.Now.plainDateISO())
    }
  } catch (error) {
    return exitOnBadOption(describeError(error))
  }
}

const revisionSchema = z.object({
  query: z.object({
    pages: z.array(
      z.object({
        revisions: z.array(
          z.object({
            revid: z.number(),
            slots: z.object({ main: z.object({ content: z.string() }) }),
            timestamp: z.string()
          })
        )
      })
    )
  })
})

/** The wikitext of the page the race cites, at `revision` or as it stands, through the MediaWiki API of its own host. */
const readPage = async (revision: string | undefined) => {
  const page = new URL(PRESIDENTIAL_RACE.polls.sourceUrl)
  const api = new URL('/w/api.php', page)
  api.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    prop: 'revisions',
    rvprop: 'ids|timestamp|content',
    rvslots: 'main',
    ...(revision === undefined
      ? { titles: decodeURIComponent(page.pathname.replace('/wiki/', '')) }
      : { revids: revision })
  }).toString()

  const response = await fetch(api, {
    headers: { 'User-Agent': 'race-polls-script/1.0' }
  })
  if (!response.ok) throw new Error(`${api.host} answered ${response.status}`)

  const answer = revisionSchema.safeParse(await response.json())
  const found = answer.data?.query.pages[0]?.revisions[0]
  if (!found) throw new Error(`${api.host} holds no such page or revision`)

  return {
    revisionId: found.revid,
    savedAt: found.timestamp,
    wikitext: found.slots.main.content
  }
}

const percent = (value: number) => value.toFixed(1).padStart(6)

const { revision, until } = readOptions()
const { candidates, polls: cited, thresholdPercent } = PRESIDENTIAL_RACE
const period = {
  since: until.subtract({ days: cited.windowDays }).toString(),
  until: until.toString()
}

try {
  const page = await readPage(revision)
  const polls = firstRoundPollsEnded(page.wikitext, period)
  if (polls.length === 0) throw new Error('no poll ended in the window')

  const means = candidateMeansOf(polls)
  const qualified = means.filter(({ mean }) => mean >= thresholdPercent)
  const read = {
    count: polls.length,
    from: polls.map((poll) => poll.start).sort()[0],
    to: polls
      .map((poll) => poll.end)
      .sort()
      .at(-1)
  }

  printStep(
    SCOPE,
    `revision ${page.revisionId} of ${page.savedAt}; ${read.count} polls ended from ${period.since} to ${period.until}`
  )
  for (const poll of polls) {
    process.stdout.write(
      `  ${poll.start} to ${poll.end}  ${poll.pollster}, ${poll.hypothesisCount} ${poll.hypothesisCount === 1 ? 'hypothesis' : 'hypotheses'}\n`
    )
  }
  for (const { candidate, mean, pollCount } of means) {
    if (candidate === means[qualified.length]?.candidate) {
      process.stdout.write(`        under ${thresholdPercent} %:\n`)
    }
    process.stdout.write(
      `${percent(mean)}  ${candidate}, in ${pollCount} of ${read.count} polls\n`
    )
  }

  // The page heads a column with a surname; the race holds the full name.
  const meanOf = (name: string) =>
    means.find(({ candidate }) => name.endsWith(` ${candidate}`))
  const changes = [
    ...qualified
      .filter(({ candidate }) =>
        candidates.every(({ name }) => !name.endsWith(` ${candidate}`))
      )
      .map(
        ({ candidate, mean, pollCount }) =>
          `${candidate} enters at ${mean}, tested in ${pollCount} of ${read.count} polls`
      ),
    ...candidates.flatMap(({ name, pollAverage }) => {
      const mean = meanOf(name)?.mean

      if (mean === undefined) return `${name} leaves: no poll tests them`
      if (mean < thresholdPercent) return `${name} leaves at ${mean}`

      return mean === pollAverage
        ? []
        : `${name}: pollAverage ${pollAverage} becomes ${mean}`
    }),
    ...(['count', 'from', 'to'] as const)
      .filter((key) => read[key] !== cited[key])
      .map((key) => `polls.${key}: ${cited[key]} becomes ${read[key]}`)
  ]

  if (changes.length === 0) {
    printStep(SCOPE, `${RACE_FILE} is up to date`)
  } else {
    printStep(
      SCOPE,
      `${RACE_FILE} to revise, with updatedOn ${period.until}:\n${changes.map((change) => `  ${change}`).join('\n')}`
    )
  }
} catch (error) {
  exitWithError(SCOPE, describeError(error))
}
