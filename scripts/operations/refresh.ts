import { setTimeout as wait } from 'node:timers/promises'
import { parseArgs } from 'node:util'

import { HOSTING } from './hosting.ts'
import { exitWithError, printStep, readCommand, runCommand } from './shell.ts'

const SCOPE = 'refresh'
const WORKFLOW = 'refresh.yml'
const REPOSITORY = HOSTING.githubRepository
const RUN_LOOKUP_ATTEMPTS = 15
const RUN_LOOKUP_INTERVAL_MS = 2000

const USAGE = `pnpm refresh — starts the "Refresh and deploy" workflow on main by hand and
follows it to its end: ingest, build, Lighthouse gate, deploy. Run it to
refresh the data now, to re-deploy the head of main without a new commit, or
after pnpm secrets:sync. A run started by hand always builds and deploys.

Usage: pnpm refresh [--force] [--dry-run]

  --force     rebuild every dataset even though no source changed
  --dry-run   print the last refresh run and what would be started; starts nothing
  -h, --help  this help

Needs gh logged in (gh auth status). Writes: starts a GitHub Actions run, which
deploys to Cloudflare Workers.
Exits 0 once the run deployed (or --dry-run), 1 when the run fails, cannot be
started or skips its Deploy step, 2 on a bad option.
docs/operations/deploying.md, "The nightly refresh".`

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

const readOptions = () => {
  try {
    return parseArgs({
      options: {
        'dry-run': { type: 'boolean' },
        force: { type: 'boolean' },
        help: { short: 'h', type: 'boolean' }
      }
    }).values
  } catch (error) {
    process.stderr.write(`${SCOPE}: ${describeError(error)}\n${USAGE}\n`)
    process.exit(2)
  }
}

const options = readOptions()
if (options.help) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const gh = (command: string) => readCommand(`gh ${command} -R ${REPOSITORY}`)

/** The run's Deploy step conclusion: `success`, or `skipped` when a newer commit or a missing token held it back. */
const deployConclusion = (runId: string) =>
  gh(
    `run view ${runId} --json jobs -q ".jobs[].steps[] | select(.name == \\"Deploy\\") | .conclusion"`
  ).stdout

const runsUrl = (runId: string) =>
  `https://github.com/${REPOSITORY}/actions/runs/${runId}`

if (options['dry-run']) {
  const last = gh(
    `run list --workflow ${WORKFLOW} --limit 1 --json databaseId,event,createdAt,conclusion -q ".[0] | [.databaseId, .event, .createdAt, .conclusion] | @tsv"`
  )
  if (!last.ok)
    exitWithError(SCOPE, 'gh could not read the runs: gh auth status')
  const [runId = '', event, createdAt, conclusion] = last.stdout.split('\t')
  if (runId) {
    printStep(
      SCOPE,
      `last run ${runId} (${event}, ${createdAt}): ${conclusion || 'running'}, Deploy ${deployConclusion(runId) || 'not reached'}`
    )
  }
  printStep(
    SCOPE,
    `dry run: would start ${WORKFLOW} on main${options.force ? ' with force=true' : ''}`
  )
  process.exit(0)
}

const latestDispatchedRun = () =>
  gh(
    `run list --workflow ${WORKFLOW} --event workflow_dispatch --branch main --limit 1 --json databaseId -q ".[0].databaseId"`
  )

// The run this command starts is the first dispatched one past the previous:
// without a sure baseline, an old run would pass for the new one.
const previous = latestDispatchedRun()
if (!previous.ok) {
  exitWithError(
    SCOPE,
    'gh could not list the previous runs, nothing started: gh auth status'
  )
}
const previousRunId = Number(previous.stdout || 0)
if (
  !runCommand(
    `gh workflow run ${WORKFLOW} -R ${REPOSITORY} --ref main -f force=${options.force ? 'true' : 'false'}`
  )
) {
  exitWithError(SCOPE, 'gh could not start the workflow: gh auth status')
}

const findRun = async (attemptsLeft: number): Promise<string> => {
  const latest = latestDispatchedRun()
  const stdout =
    latest.ok && Number(latest.stdout) > previousRunId ? latest.stdout : ''
  if (stdout || attemptsLeft <= 1) return stdout
  await wait(RUN_LOOKUP_INTERVAL_MS)

  return findRun(attemptsLeft - 1)
}

const runId = await findRun(RUN_LOOKUP_ATTEMPTS)
if (!runId) {
  exitWithError(
    SCOPE,
    `started, but the run did not show up: follow it on https://github.com/${REPOSITORY}/actions`
  )
}

printStep(SCOPE, `watching the ${WORKFLOW} run ${runId}`)
if (!runCommand(`gh run watch ${runId} -R ${REPOSITORY} --exit-status`)) {
  exitWithError(
    SCOPE,
    `the run failed, nothing deployed: ${runsUrl(runId)} — see docs/operations/troubleshooting.md`
  )
}

const deploy = deployConclusion(runId)
if (deploy !== 'success') {
  exitWithError(
    SCOPE,
    `the run passed but its Deploy step is ${deploy || 'missing'}: a newer commit reached main, or CLOUDFLARE_API_TOKEN is missing (pnpm secrets:sync) — ${runsUrl(runId)}`
  )
}

printStep(SCOPE, `deployed to https://${HOSTING.publicDomain}`)
