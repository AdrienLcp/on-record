import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import type {
  EuropeanParliamentMemberId,
  EuropeanParliamentSeat
} from '@on-record/protocol/european-parliament/member-record.ts'

import type { ParliamentFile } from '@/domain/european-parliament-votes/parliament-file.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { parseRawJson } from '@/domain/raw-parsing.ts'

/** A listed member as the Parliament's own file describes them. */
export type ParliamentMember = {
  familyName: string
  id: EuropeanParliamentMemberId
  /** Every term the member sat in, oldest first, the 6th and earlier included. */
  seats: EuropeanParliamentSeat[]
}

/** A seat in the Parliament itself, among a member's committees, groups and delegations. */
const SEAT_CLASSIFICATION = 'def/ep-entities/EU_INSTITUTION'

/** `org/ep-9`: the Parliament of the 9th term. */
const TERM_ORGANIZATION = /^org\/ep-(\d+)$/

const rawMembershipSchema = z.object({
  memberDuring: z
    .object({ endDate: z.iso.date().optional(), startDate: z.iso.date() })
    .optional(),
  membershipClassification: z.string().optional(),
  organization: z.string().optional()
})

export const rawMemberFileSchema = z.object({
  data: z
    .array(
      z.object({
        familyName: z.string().min(1),
        hasMembership: z.array(rawMembershipSchema).optional(),
        identifier: z.string()
      })
    )
    .length(1)
})

/** One member's family name and seats, read from the Open Data API's file for that member. */
export const readMemberFile = ({
  file,
  memberId
}: {
  file: ParliamentFile
  memberId: EuropeanParliamentMemberId
}): Result<ParliamentMember, IngestError> => {
  const raw = parseRawJson(file.text, rawMemberFileSchema, file.path)
  if (raw.status === 'failure') return raw
  const [member] = raw.data.data
  if (member === undefined || member.identifier !== memberId) {
    return Result.failure({
      code: 'invalid_raw_file',
      issues: `expected the file of member ${memberId}`,
      path: file.path
    })
  }

  const mandatesByTerm = new Map<number, EuropeanParliamentSeat['mandates']>()
  for (const membership of member.hasMembership ?? []) {
    const term = Number(membership.organization?.match(TERM_ORGANIZATION)?.[1])
    const period = membership.memberDuring
    const isSeat =
      membership.membershipClassification === SEAT_CLASSIFICATION &&
      Number.isInteger(term) &&
      period !== undefined
    if (!isSeat) continue
    mandatesByTerm.set(term, [
      ...(mandatesByTerm.get(term) ?? []),
      { from: period.startDate, to: period.endDate ?? null }
    ])
  }
  return Result.success({
    familyName: member.familyName,
    id: memberId,
    seats: [...mandatesByTerm]
      .map(([term, mandates]) => ({
        mandates: mandates.toSorted((left, right) =>
          left.from.localeCompare(right.from)
        ),
        term
      }))
      .toSorted((left, right) => left.term - right.term)
  })
}
