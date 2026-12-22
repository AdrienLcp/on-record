import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import {
  type EuropeanParliamentMemberId,
  europeanParliamentMemberIdSchema,
  rollCallBallotSchema
} from '@on-record/protocol/european-parliament/member-record.ts'

import type { MemberBallot } from '@/domain/european-parliament-votes/member-records.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { checkRaw } from '@/domain/raw-parsing.ts'

/**
 * The listed members' ballots of the terms that ended, as the repository
 * keeps them: those terms' files no longer change, weigh more than a
 * gigabyte and take hours to ask for, so they are read once by
 * `pnpm european-parliament:freeze` and never by a nightly run.
 */
export const closedTermBallotsSchema = z.object({
  ballots: z.array(
    z.object({
      ballot: rollCallBallotSchema,
      memberId: europeanParliamentMemberIdSchema
    })
  ),
  /** The members the terms were read for. */
  memberIds: z.array(europeanParliamentMemberIdSchema),
  /** The terms read. */
  terms: z.array(z.number().int().positive())
})

export type ClosedTermBallots = z.infer<typeof closedTermBallotsSchema>

const sameSet = <Item>(
  left: readonly Item[],
  right: readonly Item[]
): boolean =>
  left.length === right.length && left.every((item) => right.includes(item))

/**
 * The frozen ballots, refused when they were read for another list of
 * members or other terms than the ingest now has: they must be frozen again.
 */
export const readClosedTermBallots = ({
  content,
  memberIds,
  path,
  terms
}: {
  content: unknown
  memberIds: readonly EuropeanParliamentMemberId[]
  path: string
  terms: readonly number[]
}): Result<MemberBallot[], IngestError> => {
  const frozen = checkRaw(content, closedTermBallotsSchema, path)
  if (frozen.status === 'failure') return frozen
  const isCurrent =
    sameSet(frozen.data.memberIds, memberIds) &&
    sameSet(frozen.data.terms, terms)
  if (!isCurrent) return Result.failure({ code: 'stale_closed_terms', path })
  return Result.success(frozen.data.ballots)
}
