import type {
  DeputyId,
  OrganId
} from '@on-record/protocol/assembly/official-ids'
import type { PresidentialCandidateDeputyId } from '@on-record/protocol/assembly/presidential-candidate-deputies'
import type { PresidentialCandidateMemberId } from '@on-record/protocol/european-parliament/presidential-candidate-members'

export type PartyId =
  | 'lfi'
  | 'horizons'
  | 'nouvelleEnergie'
  | 'placePublique'
  | 'renaissance'
  | 'rn'

/** A candidate's party and the group its deputies vote in. */
export type RaceParty = {
  id: PartyId
  /**
   * The group whose published positions speak for it. Allied groups are not
   * merged in: UDR is a party of its own in the Assemblée data, and MoDem
   * (Dem) fields no candidate.
   */
  groupId: OrganId
  /** `true` when the party has no group and its deputies sit in an ally's. */
  sitsInAllyGroup: boolean
  /**
   * `false` when the group's acronym does not say the party (SOC for Place
   * publique): the filter then shows the acronym beside the party's name.
   */
  groupBearsItsName: boolean
}

type PartyWithoutGroup = { id: PartyId; groupId: null }

/** Years a candidate sat in the Senate before the votes on-record reads. */
export type SenateYearsNotRead = {
  officialUrl: string
  /** Oldest first. */
  years: readonly { from: number; to: number }[]
}

export type RaceCandidate = {
  /** Their votes before July 2024, when they sat in the Assemblée then. */
  closedLegislaturesId: PresidentialCandidateDeputyId | null
  /** Their deputy page, when they sit in the Assemblée. */
  deputyId: DeputyId | null
  /** Their votes at the European Parliament, when they sat there. */
  europeanParliamentId: PresidentialCandidateMemberId | null
  name: string
  party: RaceParty | PartyWithoutGroup
  /** Their mean share across the polls of the window, in percent. */
  pollAverage: number
  senateYearsNotRead: SenateYearsNotRead | null
  /** What their page's address ends with. */
  slug: string
}

const votesThroughGroup = (
  party: RaceParty | PartyWithoutGroup
): party is RaceParty => party.groupId !== null

const CANDIDATES: readonly RaceCandidate[] = [
  {
    closedLegislaturesId: 'PA720614',
    deputyId: 'PA720614',
    europeanParliamentId: '28210',
    name: 'Marine Le Pen',
    party: {
      groupBearsItsName: true,
      groupId: 'PO845401',
      id: 'rn',
      sitsInAllyGroup: false
    },
    pollAverage: 32.8,
    senateYearsNotRead: null,
    slug: 'marine-le-pen'
  },
  {
    closedLegislaturesId: 'PA2150',
    deputyId: null,
    europeanParliamentId: '96742',
    name: 'Jean-Luc Mélenchon',
    party: {
      groupBearsItsName: false,
      groupId: 'PO845413',
      id: 'lfi',
      sitsInAllyGroup: false
    },
    pollAverage: 18.3,
    senateYearsNotRead: {
      officialUrl:
        'https://www.senat.fr/senateur/melenchon_jean_luc86039k.html',
      years: [
        { from: 1986, to: 2000 },
        { from: 2004, to: 2010 }
      ]
    },
    slug: 'jean-luc-melenchon'
  },
  {
    closedLegislaturesId: null,
    deputyId: null,
    europeanParliamentId: null,
    name: 'David Lisnard',
    party: { groupId: null, id: 'nouvelleEnergie' },
    pollAverage: 16.4,
    senateYearsNotRead: null,
    slug: 'david-lisnard'
  },
  {
    closedLegislaturesId: null,
    deputyId: null,
    europeanParliamentId: '197694',
    name: 'Raphaël Glucksmann',
    party: {
      groupBearsItsName: false,
      groupId: 'PO845419',
      id: 'placePublique',
      sitsInAllyGroup: true
    },
    pollAverage: 11.9,
    senateYearsNotRead: null,
    slug: 'raphael-glucksmann'
  }
]

/**
 * The candidates a voter is likely to choose between in 2027, chosen by
 * on-record and shown with that disclosure (principle 7). Revised by hand
 * when the polls move: a candidate is in at `thresholdPercent` or more in the
 * mean of the polls ended in the `windowDays` before `updatedOn`. A poll's
 * share for a candidate is the mean of its hypotheses where they stand.
 * `parties` are the candidates' parties that vote in a group, in their order.
 */
export const PRESIDENTIAL_RACE = {
  candidates: CANDIDATES,
  parties: CANDIDATES.map((candidate) => candidate.party).filter(
    votesThroughGroup
  ),
  partiesWithoutGroup: CANDIDATES.map((candidate) => candidate.party).filter(
    (party) => !votesThroughGroup(party)
  ),
  polls: {
    count: 14,
    from: '2026-11-24',
    sourceUrl:
      'https://fr.wikipedia.org/wiki/Liste_de_sondages_sur_l%27%C3%A9lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2027',
    to: '2026-12-17',
    windowDays: 30
  },
  thresholdPercent: 10,
  updatedOn: '2026-12-22'
} as const

/** The race party a group's positions speak for, if any. */
export const racePartyOfGroup = (groupId: OrganId): RaceParty | null =>
  PRESIDENTIAL_RACE.parties.find((party) => party.groupId === groupId) ?? null

export const candidateOfSlug = (slug: string): RaceCandidate | null =>
  PRESIDENTIAL_RACE.candidates.find((candidate) => candidate.slug === slug) ??
  null

/** They sat in a parliament whose votes on-record reads. */
export const hasOwnVotes = ({
  closedLegislaturesId,
  deputyId,
  europeanParliamentId
}: RaceCandidate): boolean =>
  closedLegislaturesId !== null ||
  deputyId !== null ||
  europeanParliamentId !== null
