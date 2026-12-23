import { Result } from '@adrienlcp/result'

import type { EuropeanParliamentMemberId } from '@on-record/protocol/european-parliament/member-record.ts'
import {
  presidentialCandidateMemberIds,
  presidentialCandidateMembers
} from '@on-record/protocol/european-parliament/presidential-candidate-members.ts'

import {
  readMembers,
  readSittingDays,
  yearsOf
} from '@/domain/european-parliament-votes/cached-sittings.ts'
import type { ClosedTermBallots } from '@/domain/european-parliament-votes/closed-term-ballots.ts'
import {
  type MemberBallot,
  toEuropeanParliamentRecords,
  toMemberBallots
} from '@/domain/european-parliament-votes/member-records.ts'
import {
  decisionsFile,
  meetingsFile,
  memberFile,
  readApiFileOnce,
  readRollCallFileOnce,
  voteResultsFile
} from '@/domain/european-parliament-votes/parliament-files.ts'
import {
  type ClosedTerm,
  closedTermNumbers,
  closedTerms,
  isWithinTerm
} from '@/domain/european-parliament-votes/parliament-terms.ts'
import { readDecisionsFile } from '@/domain/european-parliament-votes/raw-decisions.ts'
import type { ParliamentMember } from '@/domain/european-parliament-votes/raw-member.ts'
import {
  isRollCallFileList,
  type RollCallFileMember,
  readRollCallFile
} from '@/domain/european-parliament-votes/raw-roll-call-file.ts'
import { rollCallFileDays } from '@/domain/european-parliament-votes/roll-call-file-days.ts'
import { readVoteResultsFile } from '@/domain/european-parliament-votes/vote-subject.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { writeGzipJsonFile } from '@/infrastructure/gzip-json-file.ts'
import { readXml } from '@/infrastructure/xml-reader.ts'

const readVoteResultsOnce = async (cacheDir: string, day: string) => {
  const file = await readApiFileOnce(voteResultsFile(cacheDir, day))
  if (file.status === 'failure') return file
  return readVoteResultsFile(file.data)
}

const readRollCallFileBallots = async ({
  cacheDir,
  day,
  members,
  term
}: {
  cacheDir: string
  day: string
  members: readonly RollCallFileMember[]
  term: ClosedTerm
}): Promise<Result<MemberBallot[], IngestError>> => {
  const file = await readRollCallFileOnce({ cacheDir, day, term })
  if (file.status === 'failure') return file
  const { path, text } = file.data
  const document = readXml({
    isList: isRollCallFileList,
    keepAttributes: true,
    path,
    text
  })
  if (document.status === 'failure') return document
  const votes = readRollCallFile({
    day,
    document: document.data,
    members,
    path,
    text
  })
  if (votes.status === 'failure') return votes
  const voteResults = await readVoteResultsOnce(cacheDir, day)
  if (voteResults.status === 'failure') return voteResults
  return Result.success(toMemberBallots(votes.data, voteResults.data))
}

const readApiSittingOnce = async ({
  cacheDir,
  day,
  memberIds
}: {
  cacheDir: string
  day: string
  memberIds: readonly EuropeanParliamentMemberId[]
}): Promise<Result<MemberBallot[], IngestError>> => {
  const decisions = await readApiFileOnce(decisionsFile(cacheDir, day))
  if (decisions.status === 'failure') return decisions
  const votes = readDecisionsFile({ file: decisions.data, memberIds })
  if (votes.status === 'failure') return votes
  const voteResults = await readVoteResultsOnce(cacheDir, day)
  if (voteResults.status === 'failure') return voteResults
  return Result.success(toMemberBallots(votes.data, voteResults.data))
}

const toRollCallFileMembers = (
  members: readonly ParliamentMember[]
): RollCallFileMember[] =>
  presidentialCandidateMembers.flatMap(({ id, rollCallFileId }) => {
    const member = members.find((candidate) => candidate.id === id)
    return member === undefined || rollCallFileId === null
      ? []
      : [{ familyName: member.familyName, id, rollCallFileId }]
  })

/** The sitting days of a closed term the API lists, its yearly lists read once. */
const listSittingDaysOnce = async ({
  cacheDir,
  term,
  today
}: {
  cacheDir: string
  term: ClosedTerm
  today: Temporal.PlainDate
}): Promise<Result<string[], IngestError>> => {
  for (const year of yearsOf(term, today)) {
    const list = await readApiFileOnce(meetingsFile(cacheDir, year))
    if (list.status === 'failure') return list
  }
  return readSittingDays({ cacheDir, term, today })
}

/** What freezing one closed term read. */
export type FrozenTermReport = {
  ballots: Record<EuropeanParliamentMemberId, number>
  ballotsWithSubject: number
  sittingDays: number
  term: number
}

/**
 * Reads every sitting of the terms that ended, from the cache where it has
 * them and from the Parliament otherwise, and writes the listed members'
 * ballots to the file the repository keeps. Fails rather than freeze a term
 * with a day missing.
 */
export const freezeClosedTerms = async ({
  cacheDir,
  closedTermBallotsFile,
  onSittingRead,
  today
}: {
  cacheDir: string
  closedTermBallotsFile: string
  /** Told of each sitting day as it is read: the first run takes hours. */
  onSittingRead: (progress: { day: string; term: number }) => void
  today: Temporal.PlainDate
}): Promise<Result<FrozenTermReport[], IngestError>> => {
  for (const { id } of presidentialCandidateMembers) {
    const file = await readApiFileOnce(memberFile(cacheDir, id))
    if (file.status === 'failure') return file
  }
  const members = await readMembers(cacheDir, presidentialCandidateMembers)
  if (members.status === 'failure') return members
  const rollCallFileMembers = toRollCallFileMembers(members.data)

  const ballots: MemberBallot[] = []
  const reports: FrozenTermReport[] = []
  for (const term of closedTerms) {
    const days =
      term.publication === 'roll-call-files'
        ? Result.success(
            rollCallFileDays.filter((day) => isWithinTerm(term, day))
          )
        : await listSittingDaysOnce({ cacheDir, term, today })
    if (days.status === 'failure') return days
    const termBallots: MemberBallot[] = []
    for (const day of days.data) {
      const sitting =
        term.publication === 'roll-call-files'
          ? await readRollCallFileBallots({
              cacheDir,
              day,
              members: rollCallFileMembers,
              term
            })
          : await readApiSittingOnce({
              cacheDir,
              day,
              memberIds: presidentialCandidateMemberIds
            })
      if (sitting.status === 'failure') return sitting
      termBallots.push(...sitting.data)
      onSittingRead({ day, term: term.number })
    }
    ballots.push(...termBallots)
    reports.push({
      ballots: Object.fromEntries(
        presidentialCandidateMemberIds.map((id) => [
          id,
          termBallots.filter(({ memberId }) => memberId === id).length
        ])
      ),
      ballotsWithSubject: termBallots.filter(
        ({ ballot }) => ballot.subject !== null
      ).length,
      sittingDays: days.data.length,
      term: term.number
    })
  }

  const records = toEuropeanParliamentRecords({
    ballots,
    members: members.data
  })
  if (records.status === 'failure') return records
  const frozen: ClosedTermBallots = {
    ballots,
    memberIds: [...presidentialCandidateMemberIds],
    terms: [...closedTermNumbers]
  }
  const written = await writeGzipJsonFile(closedTermBallotsFile, frozen)
  if (written.status === 'failure') return written
  return Result.success(reports)
}
