import { freezeClosedTerms } from '@/domain/european-parliament-votes/closed-terms-freeze.ts'
import { CACHE_DIR, CLOSED_TERM_BALLOTS_FILE } from '@/env.ts'
import { today } from '@/infrastructure/clock.ts'
import { logEvent, logFailure } from '@/ingest-log.ts'

import { exitOnHelp } from '../../../scripts/operations/shell.ts'

exitOnHelp(`pnpm european-parliament:freeze — reads the European Parliament's roll-call votes
of the terms that ended (July 2009 to July 2024) and writes the listed
candidates' ballots to the file the repository keeps, which pnpm ingest reads
in place of those terms. Run it after a change to
presidential-candidate-members.ts, then commit the file: pnpm ingest refuses
a file frozen for another list.

Usage: pnpm european-parliament:freeze [-h, --help]

Needs the network and curl: the Parliament's file server refuses Node's fetch
and serves curl. Downloads only what .cache/open-data/european-parliament/
lacks, two seconds between requests as the Parliament asks: about 1.1 GB and
three hours from an empty cache, a few minutes once it is filled.
Writes apps/ingest/src/domain/european-parliament-votes/closed-term-ballots.json.gz.
Exits 0 once the file is written, 1 when a sitting cannot be read: nothing is
written then, and a second run goes on from the files already downloaded.`)

const frozen = await freezeClosedTerms({
  cacheDir: CACHE_DIR,
  closedTermBallotsFile: CLOSED_TERM_BALLOTS_FILE,
  onSittingRead: (progress) => logEvent('sitting_read', progress),
  today: today()
})

if (frozen.status === 'failure') {
  logFailure('freeze_failed', frozen.error)
  process.exitCode = 1
} else {
  logEvent('closed_terms_frozen', {
    file: CLOSED_TERM_BALLOTS_FILE,
    terms: frozen.data
  })
}
