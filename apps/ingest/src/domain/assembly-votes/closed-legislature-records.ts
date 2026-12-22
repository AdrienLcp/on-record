import { Result } from '@adrienlcp/result'

import type {
  ClosedLegislatureBallot,
  ClosedLegislatureRecord,
  ClosedLegislatureSeat
} from '@on-record/protocol/assembly/closed-legislature-record.ts'
import type { Group } from '@on-record/protocol/assembly/group.ts'
import type { DeputyId } from '@on-record/protocol/assembly/official-ids.ts'
import type { Period } from '@on-record/protocol/period.ts'

import type { ArchiveFile } from '@/domain/assembly-votes/archive-file.ts'
import type { ClosedLegislature } from '@/domain/assembly-votes/closed-legislatures.ts'
import { seatPeriodsOf } from '@/domain/assembly-votes/deputy.ts'
import { recordedBallotsOf } from '@/domain/assembly-votes/deputy-records.ts'
import { readGroups } from '@/domain/assembly-votes/group.ts'
import {
  ACTOR_FOLDER,
  isLegislatureDeputyFile,
  rawDeputyFileSchemaOf
} from '@/domain/assembly-votes/raw-actor.ts'
import { ORGAN_FOLDER } from '@/domain/assembly-votes/raw-organ.ts'
import { rawScrutinFileSchema } from '@/domain/assembly-votes/raw-scrutin.ts'
import { toScrutinDetail } from '@/domain/assembly-votes/scrutin-detail.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { checkRaw, parseJsonText, parseRawJson } from '@/domain/raw-parsing.ts'

/** One listed deputy's line, read from one scrutin file. */
export type ListedBallot = {
  ballot: ClosedLegislatureBallot
  deputyId: DeputyId
}

/** What the scrutins zip of one closed legislature holds of the listed deputies. */
export type ClosedLegislatureBallots = {
  ballots: readonly ListedBallot[]
  legislature: ClosedLegislature
}

/**
 * The 16th legislature's zip also holds the Congress vote of 4 March 2024
 * (`VTCGR5L16V1.json`): numbered 1 like the legislature's first scrutin, its
 * lists named otherwise, senators beside deputies. It is not read.
 */
const isCongressVoteFile = (path: string): boolean => path.includes('/VTCGR')

const isVoteByGroupPresidents = (
  legislature: ClosedLegislature,
  scrutinNumber: number
): boolean =>
  legislature.groupPresidentVotes !== null &&
  legislature.groupPresidentVotes.first <= scrutinNumber &&
  scrutinNumber <= legislature.groupPresidentVotes.last

/** The lines one scrutin file of a closed legislature adds to the listed deputies' records. */
export const readListedBallots = ({
  deputyIds,
  file,
  legislature
}: {
  deputyIds: ReadonlySet<DeputyId>
  file: ArchiveFile
  legislature: ClosedLegislature
}): Result<ListedBallot[], IngestError> => {
  if (isCongressVoteFile(file.path)) return Result.success([])
  const raw = parseRawJson(file.text, rawScrutinFileSchema, file.path)
  if (raw.status === 'failure') return raw
  const scrutin = toScrutinDetail(raw.data.scrutin)

  return Result.success(
    recordedBallotsOf(scrutin)
      .filter(({ deputyId }) => deputyIds.has(deputyId))
      .map(({ ballot, deputyId, groupId }) => ({
        ballot: {
          ...ballot,
          date: scrutin.date,
          groupId,
          isVoteByGroupPresidents: isVoteByGroupPresidents(
            legislature,
            scrutin.number
          ),
          kind: scrutin.kind,
          outcome: scrutin.outcome,
          title: scrutin.title
        },
        deputyId
      }))
  )
}

/** When each listed deputy sat in one legislature; a deputy who did not sit has no entry. */
const readSeatPeriods = ({
  deputyIds,
  history,
  legislatureCode
}: {
  deputyIds: readonly DeputyId[]
  history: readonly ArchiveFile[]
  legislatureCode: string
}): Result<ReadonlyMap<DeputyId, Period[]>, IngestError> => {
  const deputyFileSchema = rawDeputyFileSchemaOf(legislatureCode)
  const actorFileNames = deputyIds.map((deputyId) => `/${deputyId}.json`)
  const periodsByDeputy = new Map<DeputyId, Period[]>()
  for (const file of history) {
    const isListedActorFile =
      file.path.includes(ACTOR_FOLDER) &&
      actorFileNames.some((fileName) => file.path.endsWith(fileName))
    if (!isListedActorFile) continue
    const json = parseJsonText(file.text, file.path)
    if (json.status === 'failure') return json
    if (!isLegislatureDeputyFile(json.data, legislatureCode)) continue
    const deputy = checkRaw(json.data, deputyFileSchema, file.path)
    if (deputy.status === 'failure') return deputy
    periodsByDeputy.set(
      deputy.data.acteur.uid['#text'],
      seatPeriodsOf(deputy.data.acteur)
    )
  }
  return Result.success(periodsByDeputy)
}

/**
 * One deputy's part of one closed legislature, `null` when they did not sit
 * in it. A ballot without a seat, or listed under a group the legislature
 * does not have, fails: the record would show a vote it cannot place.
 */
const toSeat = ({
  ballots,
  deputyId,
  groups,
  legislature,
  mandates
}: {
  ballots: readonly ClosedLegislatureBallot[]
  deputyId: DeputyId
  groups: readonly Group[]
  legislature: number
  mandates: Period[] | null
}): Result<ClosedLegislatureSeat | null, IngestError> => {
  if (mandates === null) {
    return ballots.length === 0
      ? Result.success(null)
      : Result.failure({ code: 'missing_seat', deputyId })
  }
  const listedGroupIds = new Set(ballots.map((ballot) => ballot.groupId))
  const listedGroups = groups.filter((group) => listedGroupIds.has(group.id))
  const unknownGroupId = [...listedGroupIds].find(
    (groupId) => !listedGroups.some((group) => group.id === groupId)
  )
  if (unknownGroupId !== undefined) {
    return Result.failure({ code: 'unknown_group', groupId: unknownGroupId })
  }
  return Result.success({
    ballots: ballots.toSorted((left, right) => right.scrutin - left.scrutin),
    groups: listedGroups,
    legislature,
    mandates
  })
}

/**
 * Each listed deputy's own votes in the closed legislatures, with when they
 * sat and the groups they voted under, both read from the actors and organs
 * history (AMO30), which holds every legislature. A listed deputy who sat in
 * none of them fails the run: the list is wrong.
 */
export const toClosedLegislatureRecords = ({
  deputyIds,
  history,
  legislatures
}: {
  deputyIds: readonly DeputyId[]
  history: readonly ArchiveFile[]
  legislatures: readonly ClosedLegislatureBallots[]
}): Result<ClosedLegislatureRecord[], IngestError> => {
  const seatsByDeputy = new Map<DeputyId, ClosedLegislatureSeat[]>(
    deputyIds.map((deputyId) => [deputyId, []])
  )
  const organFiles = history.filter((file) => file.path.includes(ORGAN_FOLDER))
  const oldestFirst = legislatures.toSorted(
    (left, right) => left.legislature.number - right.legislature.number
  )

  for (const { ballots, legislature } of oldestFirst) {
    const legislatureCode = String(legislature.number)
    const groups = readGroups({ legislatureCode, organFiles })
    if (groups.status === 'failure') return groups
    const periodsByDeputy = readSeatPeriods({
      deputyIds,
      history,
      legislatureCode
    })
    if (periodsByDeputy.status === 'failure') return periodsByDeputy

    for (const [deputyId, seats] of seatsByDeputy) {
      const seat = toSeat({
        ballots: ballots
          .filter((listed) => listed.deputyId === deputyId)
          .map((listed) => listed.ballot),
        deputyId,
        groups: groups.data,
        legislature: legislature.number,
        mandates: periodsByDeputy.data.get(deputyId) ?? null
      })
      if (seat.status === 'failure') return seat
      if (seat.data !== null) seats.push(seat.data)
    }
  }

  const records: ClosedLegislatureRecord[] = []
  for (const [deputyId, legislatureSeats] of seatsByDeputy) {
    if (legislatureSeats.length === 0) {
      return Result.failure({ code: 'missing_seat', deputyId })
    }
    records.push({ deputyId, legislatures: legislatureSeats })
  }
  return Result.success(records)
}
