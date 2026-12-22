import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import type {
  EuropeanParliamentMemberId,
  RollCallPosition
} from '@on-record/protocol/european-parliament/member-record.ts'

import type { ParliamentFile } from '@/domain/european-parliament-votes/parliament-file.ts'
import type {
  MemberLine,
  RollCallVote
} from '@/domain/european-parliament-votes/roll-call-vote.ts'
import { withoutVoteTime } from '@/domain/european-parliament-votes/vote-title.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { parseRawJson } from '@/domain/raw-parsing.ts'

const personRefsSchema = z.array(z.string().regex(/^person\/\d+$/))

/**
 * One decision of a sitting, as the Open Data API writes it. Only a decision
 * that names its voters is a roll call: a show of hands has none of the
 * `had_voter_*` lists.
 */
const rawDecisionSchema = z.object({
  activity_date: z.iso.date(),
  /** Three sittings of 2021 label their votes in every language but French. */
  activity_label: z
    .object({ en: z.string().optional(), fr: z.string().optional() })
    .optional(),
  had_voter_abstention: personRefsSchema.optional(),
  had_voter_against: personRefsSchema.optional(),
  had_voter_favor: personRefsSchema.optional(),
  had_voter_intended_abstention: personRefsSchema.optional(),
  had_voter_intended_against: personRefsSchema.optional(),
  had_voter_intended_favor: personRefsSchema.optional(),
  /** The vote result the decision belongs to; absent before the 10th term. */
  inverse_consists_of: z.array(z.unknown()).optional(),
  recorded_in_a_realization_of: z.array(z.string()).optional()
})

export const rawDecisionsFileSchema = z.object({
  data: z.array(rawDecisionSchema)
})

type RawDecision = z.infer<typeof rawDecisionSchema>

/** `eli/dl/doc/PV-9-2019-11-28-RCV-ITM-035`: the vote is the 35th of its day's roll-call list. */
const ROLL_CALL_ITEM = /-RCV-ITM-(\d+)$/

const isRollCall = (decision: RawDecision): boolean =>
  decision.had_voter_favor !== undefined ||
  decision.had_voter_against !== undefined ||
  decision.had_voter_abstention !== undefined

const rollCallPositions = [
  'for',
  'against',
  'abstention'
] as const satisfies readonly RollCallPosition[]

const positionIn = (
  lists: Record<RollCallPosition, readonly string[] | undefined>,
  personRef: string
): RollCallPosition[] =>
  rollCallPositions.filter((position) => lists[position]?.includes(personRef))

const invalidDecision = (path: string, issues: string) =>
  Result.failure({
    code: 'invalid_raw_file',
    issues,
    path
  } satisfies IngestError)

/**
 * The listed members' lines on one roll call. A correction declared by a
 * member who did not vote is left out: the record lists recorded votes.
 */
const toMemberLines = ({
  decision,
  memberIds,
  path
}: {
  decision: RawDecision
  memberIds: readonly EuropeanParliamentMemberId[]
  path: string
}): Result<MemberLine[], IngestError> => {
  const lines: MemberLine[] = []
  for (const memberId of memberIds) {
    const personRef = `person/${memberId}`
    const [position, ...otherPositions] = positionIn(
      {
        abstention: decision.had_voter_abstention,
        against: decision.had_voter_against,
        for: decision.had_voter_favor
      },
      personRef
    )
    if (position === undefined) continue
    const [correction = null, ...otherCorrections] = positionIn(
      {
        abstention: decision.had_voter_intended_abstention,
        against: decision.had_voter_intended_against,
        for: decision.had_voter_intended_favor
      },
      personRef
    )
    if (otherPositions.length > 0 || otherCorrections.length > 0) {
      return invalidDecision(
        path,
        `member ${memberId} is listed twice on a vote of ${decision.activity_date}`
      )
    }
    lines.push({ correction, memberId, position })
  }
  return Result.success(lines)
}

const toRollCallVote = ({
  decision,
  memberIds,
  path
}: {
  decision: RawDecision
  memberIds: readonly EuropeanParliamentMemberId[]
  path: string
}): Result<RollCallVote, IngestError> => {
  const [item, ...otherItems] = decision.recorded_in_a_realization_of ?? []
  const number = Number(item?.match(ROLL_CALL_ITEM)?.[1])
  const { en, fr } = decision.activity_label ?? {}
  const title = withoutVoteTime(fr ?? en ?? '')
  if (otherItems.length > 0 || !Number.isInteger(number) || title === '') {
    return invalidDecision(
      path,
      `a roll call of ${decision.activity_date} has no label or no rank in the day's list`
    )
  }
  const lines = toMemberLines({ decision, memberIds, path })
  if (lines.status === 'failure') return lines
  return Result.success({
    date: decision.activity_date,
    lines: lines.data,
    number,
    title,
    titleLanguage: fr === undefined ? 'en' : 'fr',
    voteResultIds: (decision.inverse_consists_of ?? []).filter(
      (id): id is string => typeof id === 'string'
    )
  })
}

/**
 * The roll-call votes of one sitting, read from the Open Data API's
 * decisions, each holding the lines of the listed members.
 */
export const readDecisionsFile = ({
  file,
  memberIds
}: {
  file: ParliamentFile
  memberIds: readonly EuropeanParliamentMemberId[]
}): Result<RollCallVote[], IngestError> => {
  if (file.text === '') return Result.success([])
  const raw = parseRawJson(file.text, rawDecisionsFileSchema, file.path)
  if (raw.status === 'failure') return raw
  const votes: RollCallVote[] = []
  for (const decision of raw.data.data.filter(isRollCall)) {
    const vote = toRollCallVote({ decision, memberIds, path: file.path })
    if (vote.status === 'failure') return vote
    votes.push(vote.data)
  }
  return Result.success(votes)
}
