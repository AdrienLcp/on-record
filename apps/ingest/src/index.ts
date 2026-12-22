import { ingest } from '@/domain/ingest-service.ts'
import {
  CACHE_DIR,
  CLOSED_TERM_BALLOTS_FILE,
  DATA_DIR,
  githubOutputFile,
  isForcedRun
} from '@/env.ts'
import { reportIngestOutcome } from '@/report-ingest-outcome.ts'
import { reportRejectedDownload } from '@/report-rejected-download.ts'

import { exitOnHelp } from '../../../scripts/operations/shell.ts'

exitOnHelp(`pnpm ingest — downloads the open data and writes the datasets. Run it before
pnpm dev or pnpm build here, or to reproduce a failed Ingest step. A source
that has not changed is not rebuilt.

Usage: pnpm ingest [--force] [-h, --help]

  --force       rebuild every dataset even though no source changed
  INGEST_FORCE  true does the same as --force

Needs the network. Writes .data/ and .cache/open-data/ at the repository root.
Exits 0 once the datasets are written, 1 when a source fails.`)

const outcome = await ingest({
  cacheDir: CACHE_DIR,
  closedTermBallotsFile: CLOSED_TERM_BALLOTS_FILE,
  dataDir: DATA_DIR,
  force: isForcedRun(),
  reportRejectedDownload: (rejection) =>
    reportRejectedDownload(rejection, githubOutputFile())
})

process.exitCode = await reportIngestOutcome(outcome, githubOutputFile())
