import { describe, expect, it } from 'vitest'

import type { RollCallBallot } from '@on-record/protocol/european-parliament/member-record.ts'

import { readClosedTermBallots } from '@/domain/european-parliament-votes/closed-term-ballots.ts'
import { toEuropeanParliamentRecords } from '@/domain/european-parliament-votes/member-records.ts'
import {
  type ParliamentMember,
  readMemberFile
} from '@/domain/european-parliament-votes/raw-member.ts'
import { isSittingDueForReading } from '@/domain/european-parliament-votes/sitting-reading-schedule.ts'

const MEMBER = '28210'

const ballotOf = (date: string, number: number): RollCallBallot => ({
  correction: null,
  date,
  number,
  position: 'for',
  subject: null,
  title: 'the bill',
  titleLanguage: 'fr'
})

const member: ParliamentMember = {
  familyName: 'Le Pen',
  id: MEMBER,
  seats: [
    { mandates: [{ from: '2004-07-20', to: '2009-07-13' }], term: 6 },
    { mandates: [{ from: '2009-07-14', to: '2014-06-30' }], term: 7 },
    { mandates: [{ from: '2014-07-01', to: '2017-06-18' }], term: 8 }
  ]
}

describe('toEuropeanParliamentRecords', () => {
  it('[european-parliament] sorts each term’s ballots newest first and names the terms it does not read', () => {
    const records = toEuropeanParliamentRecords({
      ballots: [
        { ballot: ballotOf('2010-10-20', 1), memberId: MEMBER },
        { ballot: ballotOf('2016-12-14', 3), memberId: MEMBER },
        { ballot: ballotOf('2010-10-20', 2), memberId: MEMBER },
        { ballot: ballotOf('2016-12-14', 9), memberId: 'somebody-else' }
      ],
      members: [member]
    })
    expect(records).toEqual({
      data: [
        {
          memberId: MEMBER,
          terms: [
            {
              ballots: [ballotOf('2010-10-20', 2), ballotOf('2010-10-20', 1)],
              hasCorrections: false,
              mandates: [{ from: '2009-07-14', to: '2014-06-30' }],
              term: 7
            },
            {
              ballots: [ballotOf('2016-12-14', 3)],
              hasCorrections: false,
              mandates: [{ from: '2014-07-01', to: '2017-06-18' }],
              term: 8
            }
          ],
          termsNotRead: [
            { mandates: [{ from: '2004-07-20', to: '2009-07-13' }], term: 6 }
          ]
        }
      ],
      status: 'success'
    })
  })

  it('[european-parliament] refuses a ballot cast on a day the member held no seat', () => {
    const dayAfterLeaving = '2017-06-19'
    expect(
      toEuropeanParliamentRecords({
        ballots: [{ ballot: ballotOf(dayAfterLeaving, 1), memberId: MEMBER }],
        members: [member]
      })
    ).toEqual({
      error: {
        code: 'ballot_without_seat',
        date: dayAfterLeaving,
        memberId: MEMBER
      },
      status: 'failure'
    })
  })

  it('[european-parliament] refuses a listed member who never sat', () => {
    const records = toEuropeanParliamentRecords({
      ballots: [],
      members: [{ ...member, seats: [] }]
    })
    expect(records.status === 'failure' && records.error.code).toBe(
      'member_without_seat'
    )
  })
})

describe('readMemberFile', () => {
  const SEAT = 'def/ep-entities/EU_INSTITUTION'
  const fileOf = (identifier: string) => ({
    path: 'member',
    text: JSON.stringify({
      data: [
        {
          familyName: 'Glucksmann',
          hasMembership: [
            {
              memberDuring: { startDate: '2024-07-16' },
              membershipClassification: SEAT,
              organization: 'org/ep-10'
            },
            {
              memberDuring: { endDate: '2024-07-15', startDate: '2019-07-02' },
              membershipClassification: SEAT,
              organization: 'org/ep-9'
            },
            {
              memberDuring: { startDate: '2024-07-16' },
              membershipClassification: 'def/ep-entities/EU_POLITICAL_GROUP',
              organization: 'org/7038'
            }
          ],
          identifier
        }
      ]
    })
  })

  it('[european-parliament] reads the seats among a member’s memberships, oldest term first', () => {
    expect(
      readMemberFile({ file: fileOf('197694'), memberId: '197694' })
    ).toEqual({
      data: {
        familyName: 'Glucksmann',
        id: '197694',
        seats: [
          { mandates: [{ from: '2019-07-02', to: '2024-07-15' }], term: 9 },
          { mandates: [{ from: '2024-07-16', to: null }], term: 10 }
        ]
      },
      status: 'success'
    })
  })

  it('[european-parliament] refuses the file of another member', () => {
    expect(
      readMemberFile({ file: fileOf('1529'), memberId: '197694' }).status
    ).toBe('failure')
  })
})

describe('readClosedTermBallots', () => {
  const frozen = {
    ballots: [{ ballot: ballotOf('2010-10-20', 1), memberId: MEMBER }],
    memberIds: [MEMBER],
    terms: [7, 8, 9]
  }

  it('[european-parliament] reads the ballots frozen for the members and terms the ingest has', () => {
    const ballots = readClosedTermBallots({
      content: frozen,
      memberIds: [MEMBER],
      path: 'frozen',
      terms: [9, 8, 7]
    })
    expect(ballots.status === 'success' && ballots.data).toHaveLength(1)
  })

  it('[european-parliament] refuses ballots frozen for another list of members', () => {
    expect(
      readClosedTermBallots({
        content: frozen,
        memberIds: [MEMBER, '197694'],
        path: 'frozen',
        terms: [7, 8, 9]
      })
    ).toEqual({
      error: { code: 'stale_closed_terms', path: 'frozen' },
      status: 'failure'
    })
  })
})

describe('isSittingDueForReading', () => {
  it('[european-parliament] reads a sitting never read, a recent one every night, an older one every four weeks', () => {
    const cached = (daysSinceSitting: number) =>
      isSittingDueForReading({ daysSinceSitting, isCached: true })
    expect([cached(0), cached(42), cached(43), cached(56), cached(57)]).toEqual(
      [true, true, false, true, false]
    )
    expect(
      isSittingDueForReading({ daysSinceSitting: 43, isCached: false })
    ).toBe(true)
  })

  it('[european-parliament] never asks for a sitting that has not been held', () => {
    expect(
      isSittingDueForReading({ daysSinceSitting: -1, isCached: false })
    ).toBe(false)
  })
})
