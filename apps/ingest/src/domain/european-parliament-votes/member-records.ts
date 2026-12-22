import { Result } from '@adrienlcp/result'

import type {
  EuropeanParliamentMemberId,
  EuropeanParliamentRecord,
  EuropeanParliamentTerm,
  RollCallBallot
} from '@on-record/protocol/european-parliament/member-record.ts'
import type { Period } from '@on-record/protocol/period.ts'

import {
  isWithinTerm,
  type ParliamentTerm,
  parliamentTerms
} from '@/domain/european-parliament-votes/parliament-terms.ts'
import type { ParliamentMember } from '@/domain/european-parliament-votes/raw-member.ts'
import type { RollCallVote } from '@/domain/european-parliament-votes/roll-call-vote.ts'
import {
  subjectOf,
  type VoteResult
} from '@/domain/european-parliament-votes/vote-subject.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'

/** One listed member's line on one roll-call vote, as the record holds it. */
export type MemberBallot = {
  ballot: RollCallBallot
  memberId: EuropeanParliamentMemberId
}

/** The listed members' lines of one sitting day, each vote given the title of its text. */
export const toMemberBallots = (
  votes: readonly RollCallVote[],
  voteResults: readonly VoteResult[]
): MemberBallot[] =>
  votes.flatMap((vote) => {
    const subject = subjectOf(vote, voteResults)
    return vote.lines.map(({ correction, memberId, position }) => ({
      ballot: {
        correction,
        date: vote.date,
        number: vote.number,
        position,
        subject,
        title: vote.title,
        titleLanguage: vote.titleLanguage
      },
      memberId
    }))
  })

const isWithinPeriod = ({ from, to }: Period, day: string): boolean =>
  from <= day && (to === null || day <= to)

const newestFirst = (left: RollCallBallot, right: RollCallBallot): number =>
  right.date.localeCompare(left.date) || right.number - left.number

/**
 * One member's part of one term, `null` when they did not sit in it. A
 * ballot cast on a day no seat covers fails: the record would show a vote it
 * cannot place, and the member's number is then likely somebody else's.
 */
const toTerm = ({
  ballots,
  member,
  term
}: {
  ballots: readonly RollCallBallot[]
  member: ParliamentMember
  term: ParliamentTerm
}): Result<EuropeanParliamentTerm | null, IngestError> => {
  const termBallots = ballots.filter(({ date }) => isWithinTerm(term, date))
  const mandates =
    member.seats.find((seat) => seat.term === term.number)?.mandates ?? []
  const unseatedBallot = termBallots.find(
    ({ date }) => !mandates.some((mandate) => isWithinPeriod(mandate, date))
  )
  if (unseatedBallot !== undefined) {
    return Result.failure({
      code: 'ballot_without_seat',
      date: unseatedBallot.date,
      memberId: member.id
    })
  }
  if (mandates.length === 0) return Result.success(null)
  return Result.success({
    ballots: termBallots.toSorted(newestFirst),
    hasCorrections: term.publication === 'open-data-api',
    mandates,
    term: term.number
  })
}

/**
 * Each listed member's own roll-call votes, with when they sat. A member
 * with no seat in any term fails the run: the list is wrong.
 */
export const toEuropeanParliamentRecords = ({
  ballots,
  members
}: {
  ballots: readonly MemberBallot[]
  members: readonly ParliamentMember[]
}): Result<EuropeanParliamentRecord[], IngestError> => {
  const records: EuropeanParliamentRecord[] = []
  for (const member of members) {
    const memberBallots = ballots
      .filter(({ memberId }) => memberId === member.id)
      .map(({ ballot }) => ballot)
    const terms: EuropeanParliamentTerm[] = []
    for (const term of parliamentTerms) {
      const read = toTerm({ ballots: memberBallots, member, term })
      if (read.status === 'failure') return read
      if (read.data !== null) terms.push(read.data)
    }
    const termsNotRead = member.seats.filter(
      (seat) => !parliamentTerms.some((term) => term.number === seat.term)
    )
    if (terms.length === 0 && termsNotRead.length === 0) {
      return Result.failure({
        code: 'member_without_seat',
        memberId: member.id
      })
    }
    records.push({ memberId: member.id, terms, termsNotRead })
  }
  return Result.success(records)
}
