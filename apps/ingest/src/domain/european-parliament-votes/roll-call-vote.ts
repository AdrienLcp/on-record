import type {
  EuropeanParliamentMemberId,
  RollCallPosition
} from '@on-record/protocol/european-parliament/member-record.ts'

import type { TitleLanguage } from '@/domain/european-parliament-votes/vote-title.ts'

/** One listed member's line on one roll-call vote. */
export type MemberLine = {
  correction: RollCallPosition | null
  memberId: EuropeanParliamentMemberId
  position: RollCallPosition
}

/**
 * A roll-call vote as its sitting's file gives it, holding the lines of the
 * listed members only.
 */
export type RollCallVote = {
  date: string
  lines: MemberLine[]
  /** Its rank in the sitting day's roll-call list, from 1. */
  number: number
  title: string
  titleLanguage: TitleLanguage
  /** The vote results the file ties the vote to; empty when it names none. */
  voteResultIds: string[]
}
