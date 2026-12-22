import { Result } from '@adrienlcp/result'

import type {
  DeputyRecord,
  RecordedBallot
} from '@on-record/protocol/assembly/deputy-record.ts'
import type {
  DeputyId,
  OrganId
} from '@on-record/protocol/assembly/official-ids.ts'
import type { ScrutinDetail } from '@on-record/protocol/assembly/scrutin.ts'
import type { BallotPosition } from '@on-record/protocol/votes/ballot-position.ts'

import type { IngestError } from '@/domain/ingest-errors.ts'

const intendedByDeputy = (
  scrutin: ScrutinDetail
): ReadonlyMap<DeputyId, BallotPosition> =>
  new Map(
    scrutin.corrections
      .toReversed()
      .map((correction) => [correction.deputyId, correction.intended])
  )

/** One scrutin's ballot as its deputy's record holds it. */
export type DeputyBallot = {
  ballot: RecordedBallot
  deputyId: DeputyId
  /** The group the ballot is listed under. */
  groupId: OrganId
}

/**
 * Every ballot of one scrutin, each with the majority position of the group
 * it is listed under and the deputy's "mise au point" beside it.
 */
export const recordedBallotsOf = (scrutin: ScrutinDetail): DeputyBallot[] => {
  const corrections = intendedByDeputy(scrutin)
  return scrutin.groups.flatMap((group) =>
    group.ballots.map((ballot) => ({
      ballot: {
        byDelegation: ballot.byDelegation,
        correction: corrections.get(ballot.deputyId) ?? null,
        groupPosition: group.majorityPosition,
        position: ballot.position,
        scrutin: scrutin.number
      },
      deputyId: ballot.deputyId,
      groupId: group.groupId
    }))
  )
}

/**
 * Every deputy's own record, newest scrutin first. A deputy with no ballot
 * gets an empty record, so every deputy page has its file.
 */
export const toDeputyRecords = ({
  deputyIds,
  scrutins
}: {
  deputyIds: readonly DeputyId[]
  scrutins: readonly ScrutinDetail[]
}): Result<DeputyRecord[], IngestError> => {
  const ballotsByDeputy = new Map<DeputyId, RecordedBallot[]>(
    deputyIds.map((deputyId) => [deputyId, []])
  )
  const newestFirst = scrutins.toSorted(
    (left, right) => right.number - left.number
  )

  for (const scrutin of newestFirst) {
    for (const { ballot, deputyId } of recordedBallotsOf(scrutin)) {
      const deputyBallots = ballotsByDeputy.get(deputyId)
      if (deputyBallots === undefined) {
        return Result.failure({
          code: 'unknown_deputy',
          deputyId,
          scrutin: scrutin.number
        })
      }
      deputyBallots.push(ballot)
    }
  }

  return Result.success(
    [...ballotsByDeputy].map(([deputyId, ballots]) => ({ ballots, deputyId }))
  )
}
