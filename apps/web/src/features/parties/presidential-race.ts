import type {
  DeputyId,
  OrganId
} from '@on-record/protocol/assembly/official-ids'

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

export type RaceCandidate = {
  name: string
  /** Their mean share across the polls of the window, in percent. */
  pollAverage: number
  /** Their own page, when they sit in the Assemblée. */
  deputyId: DeputyId | null
  party: RaceParty | PartyWithoutGroup
}

const votesThroughGroup = (
  party: RaceParty | PartyWithoutGroup
): party is RaceParty => party.groupId !== null

const CANDIDATES: readonly RaceCandidate[] = [
  {
    deputyId: 'PA720614',
    name: 'Marine Le Pen',
    party: {
      groupBearsItsName: true,
      groupId: 'PO845401',
      id: 'rn',
      sitsInAllyGroup: false
    },
    pollAverage: 32.8
  },
  {
    deputyId: null,
    name: 'Jean-Luc Mélenchon',
    party: {
      groupBearsItsName: false,
      groupId: 'PO845413',
      id: 'lfi',
      sitsInAllyGroup: false
    },
    pollAverage: 18.3
  },
  {
    deputyId: null,
    name: 'David Lisnard',
    party: { groupId: null, id: 'nouvelleEnergie' },
    pollAverage: 16.4
  },
  {
    deputyId: null,
    name: 'Raphaël Glucksmann',
    party: {
      groupBearsItsName: false,
      groupId: 'PO845419',
      id: 'placePublique',
      sitsInAllyGroup: true
    },
    pollAverage: 11.9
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
