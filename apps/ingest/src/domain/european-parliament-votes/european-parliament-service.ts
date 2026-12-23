import { Result } from '@adrienlcp/result'

import type { EuropeanParliamentRecord } from '@on-record/protocol/european-parliament/member-record.ts'
import {
  presidentialCandidateMemberIds,
  presidentialCandidateMembers
} from '@on-record/protocol/european-parliament/presidential-candidate-members.ts'

import {
  readMembers,
  readSittingDays,
  readTermBallots,
  yearsOf
} from '@/domain/european-parliament-votes/cached-sittings.ts'
import { readClosedTermBallots } from '@/domain/european-parliament-votes/closed-term-ballots.ts'
import { toEuropeanParliamentRecords } from '@/domain/european-parliament-votes/member-records.ts'
import {
  type ApiFile,
  askForApiFile,
  decisionsFile,
  isCached,
  meetingsFile,
  memberFile,
  type RefusedParliamentFile,
  voteResultsFile
} from '@/domain/european-parliament-votes/parliament-files.ts'
import {
  closedTermNumbers,
  type ParliamentTerm,
  runningTerms
} from '@/domain/european-parliament-votes/parliament-terms.ts'
import { isSittingDueForReading } from '@/domain/european-parliament-votes/sitting-reading-schedule.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { readCachedValidators } from '@/infrastructure/download-cache.ts'
import { readGzipJsonFile } from '@/infrastructure/gzip-json-file.ts'

/** What a night's reading of the running term did to the cache. */
export type RunningTermRefresh = {
  hasChanged: boolean
  /** False when the Parliament did not serve a file: the cached copies stand in. */
  isReachable: boolean
  /** The `Last-Modified` of the latest sitting's decisions, when the API sent one. */
  lastModified: string | null
  refusedFiles: RefusedParliamentFile[]
}

/** Which files of the running term tonight's run asks the Parliament for. */
const filesDueTonight = async ({
  cacheDir,
  term,
  today
}: {
  cacheDir: string
  term: ParliamentTerm
  today: Temporal.PlainDate
}): Promise<Result<ApiFile[], IngestError>> => {
  const days = await readSittingDays({ cacheDir, term, today })
  if (days.status === 'failure') return days
  const due: ApiFile[] = []
  for (const day of days.data) {
    const files = [decisionsFile(cacheDir, day), voteResultsFile(cacheDir, day)]
    // A run cut short between the two leaves a sitting half read.
    let hasBothCopies = true
    for (const file of files) {
      const hasCopy = await isCached(file)
      if (hasCopy.status === 'failure') return hasCopy
      hasBothCopies &&= hasCopy.data
    }
    const isDue = isSittingDueForReading({
      daysSinceSitting: today.since(Temporal.PlainDate.from(day)).days,
      isCached: hasBothCopies
    })
    if (isDue) due.push(...files)
  }
  return Result.success(due)
}

const latestLastModified = async ({
  cacheDir,
  today
}: {
  cacheDir: string
  today: Temporal.PlainDate
}): Promise<Result<string | null, IngestError>> => {
  for (const term of runningTerms.toReversed()) {
    const days = await readSittingDays({ cacheDir, term, today })
    if (days.status === 'failure') return days
    for (const day of days.data.toReversed()) {
      const { cacheDir: sittingDir, url } = decisionsFile(cacheDir, day)
      const validators = await readCachedValidators(sittingDir, url)
      if (validators.status === 'failure') return validators
      if (validators.data?.lastModified != null) {
        return Result.success(validators.data.lastModified)
      }
    }
  }
  return Result.success(null)
}

/**
 * Brings the cached files of the running term up to date: the listed
 * members' own files, this year's list of sittings, and the sittings due
 * tonight. Once the Parliament fails to serve a file, the rest are not asked
 * for this run: each attempt would wait through every retry.
 */
export const refreshRunningTerm = async ({
  cacheDir,
  today
}: {
  cacheDir: string
  today: Temporal.PlainDate
}): Promise<Result<RunningTermRefresh, IngestError>> => {
  const refresh: RunningTermRefresh = {
    hasChanged: false,
    isReachable: true,
    lastModified: null,
    refusedFiles: []
  }
  const ask = async (files: readonly ApiFile[]) => {
    for (const file of files) {
      if (!refresh.isReachable) return Result.success()
      const answer = await askForApiFile(file)
      if (answer.status === 'failure') return answer
      if (answer.data.status === 'changed') refresh.hasChanged = true
      if (answer.data.status === 'unreachable') refresh.isReachable = false
      if (answer.data.status === 'refused') {
        refresh.refusedFiles.push(answer.data.refusal)
      }
    }
    return Result.success()
  }

  const members = await ask(
    presidentialCandidateMembers.map(({ id }) => memberFile(cacheDir, id))
  )
  if (members.status === 'failure') return members
  for (const term of runningTerms) {
    const lists: ApiFile[] = []
    for (const year of yearsOf(term, today)) {
      const list = meetingsFile(cacheDir, year)
      const hasCopy = await isCached(list)
      if (hasCopy.status === 'failure') return hasCopy
      if (year === today.year || !hasCopy.data) lists.push(list)
    }
    const listed = await ask(lists)
    if (listed.status === 'failure') return listed
    const due = await filesDueTonight({ cacheDir, term, today })
    if (due.status === 'failure') return due
    const sittings = await ask(due.data)
    if (sittings.status === 'failure') return sittings
  }

  const lastModified = await latestLastModified({ cacheDir, today })
  if (lastModified.status === 'failure') return lastModified
  return Result.success({ ...refresh, lastModified: lastModified.data })
}

/**
 * The listed members' records: the terms that ended from the ballots the
 * repository keeps frozen, the running one from the cached sittings.
 */
export const readEuropeanParliamentRecords = async ({
  cacheDir,
  closedTermBallotsFile,
  today
}: {
  cacheDir: string
  closedTermBallotsFile: string
  today: Temporal.PlainDate
}): Promise<Result<EuropeanParliamentRecord[], IngestError>> => {
  const frozen = await readGzipJsonFile(closedTermBallotsFile)
  if (frozen.status === 'failure') return frozen
  const closedTermBallots = readClosedTermBallots({
    content: frozen.data,
    memberIds: presidentialCandidateMemberIds,
    path: closedTermBallotsFile,
    terms: closedTermNumbers
  })
  if (closedTermBallots.status === 'failure') return closedTermBallots
  const ballots = [...closedTermBallots.data]
  for (const term of runningTerms) {
    const termBallots = await readTermBallots({
      cacheDir,
      memberIds: presidentialCandidateMemberIds,
      term,
      today
    })
    if (termBallots.status === 'failure') return termBallots
    ballots.push(...termBallots.data)
  }
  const members = await readMembers(cacheDir, presidentialCandidateMembers)
  if (members.status === 'failure') return members
  return toEuropeanParliamentRecords({ ballots, members: members.data })
}
