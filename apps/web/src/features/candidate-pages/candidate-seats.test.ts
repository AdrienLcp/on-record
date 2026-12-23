import { describe, expect, it } from 'vitest'

import type { ClosedLegislatureBallot } from '@on-record/protocol/assembly/closed-legislature-record'
import type { RollCallBallot } from '@on-record/protocol/european-parliament/member-record'

import {
  type AssemblySeat,
  assemblyBallotFiltersOf,
  candidateSeats,
  type EuropeanSeat,
  filterAssemblyBallots,
  filterRollCallBallots,
  rollCallFiltersOf,
  seatValueOf,
  yearsOf
} from './candidate-seats'

const assemblyBallot = (
  scrutin: number,
  overrides: Partial<ClosedLegislatureBallot> = {}
): ClosedLegislatureBallot => ({
  byDelegation: false,
  correction: null,
  date: '2020-03-19',
  groupId: 'PO1',
  groupPosition: 'for',
  isVoteByGroupPresidents: false,
  kind: 'ordinary',
  outcome: 'adopted',
  position: 'for',
  scrutin,
  title: `l'article ${scrutin}`,
  ...overrides
})

const assemblySeat = (overrides: Partial<AssemblySeat> = {}): AssemblySeat => ({
  ballots: [],
  chamber: 'assembly',
  groups: [
    {
      color: null,
      from: '2017-06-27',
      id: 'PO1',
      name: 'Groupe',
      shortName: 'GR',
      to: null
    },
    {
      color: null,
      from: '2017-06-21',
      id: 'PO2',
      name: 'Non inscrit',
      shortName: 'NI',
      to: null
    }
  ],
  legislature: 15,
  mandates: [{ from: '2017-06-21', to: '2022-06-21' }],
  ...overrides
})

const rollCall = (
  number: number,
  overrides: Partial<RollCallBallot> = {}
): RollCallBallot => ({
  correction: null,
  date: '2019-11-28',
  number,
  position: 'for',
  subject: null,
  title: `B9-000${number}/2019 - § 1`,
  titleLanguage: 'fr',
  ...overrides
})

const europeanSeat = (overrides: Partial<EuropeanSeat> = {}): EuropeanSeat => ({
  ballots: [],
  chamber: 'europeanParliament',
  hasCorrections: false,
  mandates: [{ from: '2014-07-01', to: '2017-06-18' }],
  term: 8,
  ...overrides
})

describe('candidateSeats', () => {
  it('[seats] files the seats of both parliaments under one order, latest first', () => {
    const seats = candidateSeats({
      closedLegislatures: {
        deputyId: 'PA2150',
        legislatures: [assemblySeat()]
      },
      europeanParliament: {
        memberId: '96742',
        terms: [
          europeanSeat({
            mandates: [{ from: '2009-07-14', to: '2014-06-30' }],
            term: 7
          }),
          europeanSeat()
        ],
        termsNotRead: []
      }
    })

    expect(seats.map(seatValueOf)).toEqual([
      'assemblee-15',
      'parlement-europeen-8',
      'parlement-europeen-7'
    ])
  })

  it('[seats] has none for a candidate who never sat', () => {
    expect(
      candidateSeats({ closedLegislatures: null, europeanParliament: null })
    ).toEqual([])
  })
})

describe('yearsOf', () => {
  it('[years] spans from the first period to the last, open while it lasts', () => {
    expect(
      yearsOf({
        mandates: [
          { from: '2022-06-22', to: '2022-07-22' },
          { from: '2024-01-12', to: '2024-06-09' }
        ]
      })
    ).toEqual({ from: 2022, to: 2024 })
    expect(yearsOf({ mandates: [{ from: '2024-07-16', to: null }] })).toEqual({
      from: 2024,
      to: null
    })
  })
})

describe('Assemblée votes', () => {
  const seat = assemblySeat({
    ballots: [
      assemblyBallot(5, { kind: 'solemn', position: 'against' }),
      assemblyBallot(4, { groupId: 'PO2', position: 'against' }),
      assemblyBallot(3, { isVoteByGroupPresidents: true }),
      assemblyBallot(2, { groupPosition: null }),
      assemblyBallot(1, { byDelegation: true, title: "l'énergie" })
    ]
  })
  const shown = (
    filters: Partial<Parameters<typeof filterAssemblyBallots>[0]['filters']>
  ) =>
    filterAssemblyBallots({
      filters: { ballot: 'all', kind: 'all', query: '', ...filters },
      seat
    }).map(({ scrutin }) => scrutin)

  it('[group] never sets a non-registered deputy against a group', () => {
    expect(shown({ ballot: 'againstGroup' })).toEqual([5])
    expect(shown({ ballot: 'withGroup' })).toEqual([3, 1])
  })

  it('[filters] finds a kind, a way of voting and words without their accents', () => {
    expect(shown({ kind: 'solemn' })).toEqual([5])
    expect(shown({ ballot: 'byGroupPresidents' })).toEqual([3])
    expect(shown({ ballot: 'delegated' })).toEqual([1])
    expect(shown({ query: 'energie' })).toEqual([1])
  })

  it('[filters] offers only the ones that find a vote', () => {
    expect(assemblyBallotFiltersOf(seat)).toEqual([
      'all',
      'withGroup',
      'againstGroup',
      'delegated',
      'byGroupPresidents'
    ])
  })
})

describe('European Parliament votes', () => {
  const seat = europeanSeat({
    ballots: [
      rollCall(3, { correction: 'against' }),
      rollCall(2, { position: 'abstention', subject: 'Incendies de forêts' }),
      rollCall(1, { position: 'against' })
    ],
    hasCorrections: true
  })
  const shown = (
    filters: Partial<Parameters<typeof filterRollCallBallots>[0]['filters']>
  ) =>
    filterRollCallBallots({
      filters: { ballot: 'all', query: '', ...filters },
      seat
    }).map(({ number }) => number)

  it('[filters] finds a position as recorded, whatever was declared afterwards', () => {
    expect(shown({ ballot: 'against' })).toEqual([1])
    expect(shown({ ballot: 'corrected' })).toEqual([3])
  })

  it('[search] reads the text and the label of the vote', () => {
    expect(shown({ query: 'forets' })).toEqual([2])
    expect(shown({ query: 'B9-0001' })).toEqual([1])
  })

  it('[filters] offers corrections only on a term that publishes them', () => {
    expect(rollCallFiltersOf(seat)).toContain('corrected')
    expect(rollCallFiltersOf(europeanSeat())).not.toContain('corrected')
  })
})
