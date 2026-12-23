import { Result } from '@adrienlcp/result'

import type { EuropeanParliamentMemberId } from '@on-record/protocol/european-parliament/member-record.ts'
import type { ListedMember } from '@on-record/protocol/european-parliament/presidential-candidate-members.ts'

import {
  type MemberBallot,
  toMemberBallots
} from '@/domain/european-parliament-votes/member-records.ts'
import {
  decisionsFile,
  meetingsFile,
  memberFile,
  readApiFile,
  voteResultsFile
} from '@/domain/european-parliament-votes/parliament-files.ts'
import {
  isWithinTerm,
  type ParliamentTerm
} from '@/domain/european-parliament-votes/parliament-terms.ts'
import { readDecisionsFile } from '@/domain/european-parliament-votes/raw-decisions.ts'
import { readMeetingsFile } from '@/domain/european-parliament-votes/raw-meetings.ts'
import {
  type ParliamentMember,
  readMemberFile
} from '@/domain/european-parliament-votes/raw-member.ts'
import { readVoteResultsFile } from '@/domain/european-parliament-votes/vote-subject.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'

const yearOf = (day: string): number => Number(day.slice(0, 4))

export const yearsOf = (
  term: ParliamentTerm,
  today: Temporal.PlainDate
): number[] => {
  const lastYear = term.to === null ? today.year : yearOf(term.to)
  return Array.from(
    { length: lastYear - yearOf(term.from) + 1 },
    (_, index) => yearOf(term.from) + index
  )
}

/** The sitting days of a term up to today, from the cached lists of its years, oldest first. */
export const readSittingDays = async ({
  cacheDir,
  term,
  today
}: {
  cacheDir: string
  term: ParliamentTerm
  today: Temporal.PlainDate
}): Promise<Result<string[], IngestError>> => {
  const days: string[] = []
  for (const year of yearsOf(term, today)) {
    const file = await readApiFile(meetingsFile(cacheDir, year))
    if (file.status === 'failure') return file
    if (file.data === null) continue
    const listed = readMeetingsFile(file.data)
    if (listed.status === 'failure') return listed
    days.push(...listed.data)
  }
  return Result.success(
    [...new Set(days)]
      .filter((day) => isWithinTerm(term, day) && day <= today.toString())
      .toSorted()
  )
}

/** The listed members' ballots of one sitting day read through the API, from the cache. */
const readSittingBallots = async ({
  cacheDir,
  day,
  memberIds
}: {
  cacheDir: string
  day: string
  memberIds: readonly EuropeanParliamentMemberId[]
}): Promise<Result<MemberBallot[], IngestError>> => {
  const decisions = await readApiFile(decisionsFile(cacheDir, day))
  if (decisions.status === 'failure') return decisions
  if (decisions.data === null) return Result.success([])
  const votes = readDecisionsFile({ file: decisions.data, memberIds })
  if (votes.status === 'failure') return votes
  const results = await readApiFile(voteResultsFile(cacheDir, day))
  if (results.status === 'failure') return results
  const voteResults =
    results.data === null
      ? Result.success([])
      : readVoteResultsFile(results.data)
  if (voteResults.status === 'failure') return voteResults
  return Result.success(toMemberBallots(votes.data, voteResults.data))
}

export const readTermBallots = async ({
  cacheDir,
  memberIds,
  term,
  today
}: {
  cacheDir: string
  memberIds: readonly EuropeanParliamentMemberId[]
  term: ParliamentTerm
  today: Temporal.PlainDate
}): Promise<Result<MemberBallot[], IngestError>> => {
  const days = await readSittingDays({ cacheDir, term, today })
  if (days.status === 'failure') return days
  const ballots: MemberBallot[] = []
  for (const day of days.data) {
    const sitting = await readSittingBallots({ cacheDir, day, memberIds })
    if (sitting.status === 'failure') return sitting
    ballots.push(...sitting.data)
  }
  return Result.success(ballots)
}

export const readMembers = async (
  cacheDir: string,
  listed: readonly ListedMember[]
): Promise<Result<ParliamentMember[], IngestError>> => {
  const members: ParliamentMember[] = []
  for (const { id } of listed) {
    const { url } = memberFile(cacheDir, id)
    const file = await readApiFile(memberFile(cacheDir, id))
    if (file.status === 'failure') return file
    if (file.data === null) {
      return Result.failure({
        code: 'cache_unavailable',
        path: url,
        reason: 'the member was never read from the Parliament'
      })
    }
    const member = readMemberFile({ file: file.data, memberId: id })
    if (member.status === 'failure') return member
    members.push(member.data)
  }
  return Result.success(members)
}
