import type {
  ClosedLegislatureBallot,
  ClosedLegislatureRecord,
  ClosedLegislatureSeat
} from '@on-record/protocol/assembly/closed-legislature-record'
import type {
  EuropeanParliamentRecord,
  EuropeanParliamentTerm,
  RollCallBallot
} from '@on-record/protocol/european-parliament/member-record'
import type { Period } from '@on-record/protocol/period'

import type { KindFilter } from '@/features/scrutins/scrutin-search'
import { matchesQuery } from '@/helpers/search-text'

export type AssemblySeat = ClosedLegislatureSeat & { chamber: 'assembly' }

export type EuropeanSeat = EuropeanParliamentTerm & {
  chamber: 'europeanParliament'
}

/** One legislature or term a candidate sat in, with their votes there. */
export type CandidateSeat = AssemblySeat | EuropeanSeat

/** When the seat was first taken: no record comes without a seat period. */
const firstDayOf = ({ mandates }: { mandates: readonly Period[] }): string =>
  mandates[0]?.from ?? ''

/** Every seat of both parliaments, the latest taken first. */
export const candidateSeats = ({
  closedLegislatures,
  europeanParliament
}: {
  closedLegislatures: ClosedLegislatureRecord | null
  europeanParliament: EuropeanParliamentRecord | null
}): CandidateSeat[] =>
  [
    ...(closedLegislatures?.legislatures ?? []).map(
      (seat): AssemblySeat => ({ ...seat, chamber: 'assembly' })
    ),
    ...(europeanParliament?.terms ?? []).map(
      (seat): EuropeanSeat => ({ ...seat, chamber: 'europeanParliament' })
    )
  ].toSorted((first, second) =>
    firstDayOf(second).localeCompare(firstDayOf(first))
  )

/** How the address names a seat: `assemblee-16`, `parlement-europeen-9`. */
export const seatValueOf = (seat: CandidateSeat): string =>
  seat.chamber === 'assembly'
    ? `assemblee-${seat.legislature}`
    : `parlement-europeen-${seat.term}`

/** The years a seat was held; `to` is `null` while it lasts. */
export const yearsOf = ({
  mandates
}: {
  mandates: readonly Period[]
}): { from: number; to: number | null } => {
  const lastDay = mandates.at(-1)?.to ?? null

  return {
    from: Number(firstDayOf({ mandates }).slice(0, 4)),
    to: lastDay === null ? null : Number(lastDay.slice(0, 4))
  }
}

/** The non-registered deputies are listed as a group, and are none. */
const NON_REGISTERED = 'NI'

/** The group a ballot is filed under, or `null` for a deputy who sat in none. */
export const groupOfBallot = ({
  ballot,
  seat
}: {
  ballot: ClosedLegislatureBallot
  seat: AssemblySeat
}): AssemblySeat['groups'][number] | null =>
  seat.groups.find(
    ({ id, shortName }) => id === ballot.groupId && shortName !== NON_REGISTERED
  ) ?? null

const ASSEMBLY_BALLOT_FILTERS = [
  'all',
  'withGroup',
  'againstGroup',
  'corrected',
  'delegated',
  'byGroupPresidents'
] as const

export type AssemblyBallotFilter = (typeof ASSEMBLY_BALLOT_FILTERS)[number]

type AssemblyLine = { ballot: ClosedLegislatureBallot; seat: AssemblySeat }

const isComparableWithGroup = ({ ballot, seat }: AssemblyLine): boolean =>
  groupOfBallot({ ballot, seat }) !== null &&
  ballot.groupPosition !== null &&
  ballot.position !== 'nonVoting'

const ASSEMBLY_BALLOT_TESTS = {
  againstGroup: (line) =>
    isComparableWithGroup(line) &&
    line.ballot.position !== line.ballot.groupPosition,
  all: () => true,
  byGroupPresidents: ({ ballot }) => ballot.isVoteByGroupPresidents,
  corrected: ({ ballot }) => ballot.correction !== null,
  delegated: ({ ballot }) => ballot.byDelegation,
  withGroup: (line) =>
    isComparableWithGroup(line) &&
    line.ballot.position === line.ballot.groupPosition
} satisfies Record<AssemblyBallotFilter, (line: AssemblyLine) => boolean>

export const countAssemblyBallots = ({
  filter,
  seat
}: {
  filter: AssemblyBallotFilter
  seat: AssemblySeat
}): number =>
  seat.ballots.filter((ballot) =>
    ASSEMBLY_BALLOT_TESTS[filter]({ ballot, seat })
  ).length

/** The filters that find a vote in this seat: no "like their group" without one. */
export const assemblyBallotFiltersOf = (
  seat: AssemblySeat
): AssemblyBallotFilter[] =>
  ASSEMBLY_BALLOT_FILTERS.filter(
    (filter) => countAssemblyBallots({ filter, seat }) > 0
  )

export const filterAssemblyBallots = ({
  filters,
  seat
}: {
  filters: { ballot: AssemblyBallotFilter; kind: KindFilter; query: string }
  seat: AssemblySeat
}): ClosedLegislatureBallot[] =>
  seat.ballots.filter(
    (ballot) =>
      (filters.kind === 'all' || ballot.kind === filters.kind) &&
      ASSEMBLY_BALLOT_TESTS[filters.ballot]({ ballot, seat }) &&
      matchesQuery({ query: filters.query, text: ballot.title })
  )

const ROLL_CALL_FILTERS = [
  'all',
  'for',
  'against',
  'abstention',
  'corrected'
] as const

export type RollCallFilter = (typeof ROLL_CALL_FILTERS)[number]

/** Corrections are filtered only on the terms that publish them. */
export const rollCallFiltersOf = (seat: EuropeanSeat): RollCallFilter[] =>
  ROLL_CALL_FILTERS.filter(
    (filter) => filter !== 'corrected' || seat.hasCorrections
  )

const matchesRollCallFilter = ({
  ballot,
  filter
}: {
  ballot: RollCallBallot
  filter: RollCallFilter
}): boolean => {
  switch (filter) {
    case 'all':
      return true
    case 'corrected':
      return ballot.correction !== null
    default:
      return ballot.position === filter
  }
}

export const filterRollCallBallots = ({
  filters,
  seat
}: {
  filters: { ballot: RollCallFilter; query: string }
  seat: EuropeanSeat
}): RollCallBallot[] =>
  seat.ballots.filter(
    (ballot) =>
      matchesRollCallFilter({ ballot, filter: filters.ballot }) &&
      matchesQuery({
        query: filters.query,
        text: `${ballot.subject ?? ''} ${ballot.title}`
      })
  )
