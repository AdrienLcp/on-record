import { describe, expect, it } from 'vitest'

import { PRESIDENTIAL_RACE, racePartyOfGroup } from './presidential-race'

describe('PRESIDENTIAL_RACE', () => {
  it('[race] keeps only candidates at or above the threshold, highest first', () => {
    const averages = PRESIDENTIAL_RACE.candidates.map(
      (candidate) => candidate.pollAverage
    )

    expect(
      averages.every((average) => average >= PRESIDENTIAL_RACE.thresholdPercent)
    ).toBe(true)
    expect(averages).toEqual([...averages].sort((a, b) => b - a))
  })

  it('[race] reads only polls ended in the window before the update', () => {
    const { polls, updatedOn } = PRESIDENTIAL_RACE
    const update = Temporal.PlainDate.from(updatedOn)
    const lastPoll = Temporal.PlainDate.from(polls.to)

    expect(Temporal.PlainDate.compare(lastPoll, update)).toBeLessThanOrEqual(0)
    expect(lastPoll.until(update).days).toBeLessThanOrEqual(polls.windowDays)
    expect(
      Temporal.PlainDate.compare(polls.from, polls.to)
    ).toBeLessThanOrEqual(0)
  })

  it('[race] compares the candidates’ parties that vote in a group, in their order', () => {
    expect(PRESIDENTIAL_RACE.parties.map((party) => party.id)).toEqual([
      'rn',
      'lfi',
      'placePublique'
    ])
  })

  it('gives each group to one party at most', () => {
    const groupIds = PRESIDENTIAL_RACE.parties.map((party) => party.groupId)

    expect(new Set(groupIds).size).toBe(groupIds.length)
  })
})

describe('racePartyOfGroup', () => {
  it('finds the party a group speaks for', () => {
    expect(racePartyOfGroup('PO845401')?.id).toBe('rn')
  })

  it('leaves allied groups out of the party they back', () => {
    expect(racePartyOfGroup('PO872880')).toBeNull()
    expect(racePartyOfGroup('PO845454')).toBeNull()
  })
})
