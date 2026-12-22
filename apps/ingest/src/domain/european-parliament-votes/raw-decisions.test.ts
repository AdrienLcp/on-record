import { describe, expect, it } from 'vitest'

import { readDecisionsFile } from '@/domain/european-parliament-votes/raw-decisions.ts'

const CANDIDATE = '197694'
const COLLEAGUE = '96713'

const rollCall = (decision: object) => ({
  activity_date: '2019-11-28',
  activity_label: { en: 'the bill - Am 1', fr: 'le texte - Am 1' },
  had_voter_abstention: [],
  had_voter_against: [`person/${COLLEAGUE}`],
  had_voter_favor: [`person/${CANDIDATE}`],
  recorded_in_a_realization_of: ['eli/dl/doc/PV-9-2019-11-28-RCV-ITM-035'],
  ...decision
})

const read = (decisions: object[], memberIds = [CANDIDATE]) =>
  readDecisionsFile({
    file: { path: 'decisions', text: JSON.stringify({ data: decisions }) },
    memberIds
  })

describe('readDecisionsFile', () => {
  it('[european-parliament] reads a listed member’s position and the vote’s rank in its day', () => {
    expect(read([rollCall({})])).toEqual({
      data: [
        {
          date: '2019-11-28',
          lines: [{ correction: null, memberId: CANDIDATE, position: 'for' }],
          number: 35,
          title: 'le texte - Am 1',
          titleLanguage: 'fr',
          voteResultIds: []
        }
      ],
      status: 'success'
    })
  })

  it('[european-parliament] leaves out a decision that names no voter: a show of hands', () => {
    const showOfHands = { activity_date: '2019-11-28' }
    const votes = read([showOfHands, rollCall({})])
    expect(votes.status === 'success' && votes.data).toHaveLength(1)
  })

  it('[european-parliament] keeps the position a voter declared afterwards as a correction', () => {
    const votes = read([
      rollCall({ had_voter_intended_against: [`person/${CANDIDATE}`] })
    ])
    expect(votes.status === 'success' && votes.data[0]?.lines).toEqual([
      { correction: 'against', memberId: CANDIDATE, position: 'for' }
    ])
  })

  it('[european-parliament] gives no line to a member who declared a position without voting', () => {
    const votes = read([
      rollCall({
        had_voter_favor: [],
        had_voter_intended_favor: [`person/${CANDIDATE}`]
      })
    ])
    expect(votes.status === 'success' && votes.data[0]?.lines).toEqual([])
  })

  it('[european-parliament] falls back on the English label, without the time appended to it', () => {
    const votes = read([
      rollCall({
        activity_label: { en: 'the bill - Am 42 07/06/2021 20:37:34.463' }
      })
    ])
    expect(votes.status === 'success' && votes.data[0]).toMatchObject({
      title: 'the bill - Am 42',
      titleLanguage: 'en'
    })
  })

  it('[european-parliament] names the vote result a decision of the 10th term is tied to', () => {
    const votes = read([
      rollCall({ inverse_consists_of: ['eli/dl/event/VOT-ITM-993487'] })
    ])
    expect(votes.status === 'success' && votes.data[0]?.voteResultIds).toEqual([
      'eli/dl/event/VOT-ITM-993487'
    ])
  })

  it('[european-parliament] refuses a file that lists a member under two positions', () => {
    const votes = read([
      rollCall({ had_voter_against: [`person/${CANDIDATE}`] })
    ])
    expect(votes.status === 'failure' && votes.error.code).toBe(
      'invalid_raw_file'
    )
  })

  it('[european-parliament] refuses a roll call with no rank in the day’s list', () => {
    const votes = read([rollCall({ recorded_in_a_realization_of: [] })])
    expect(votes.status).toBe('failure')
  })

  it('[european-parliament] reads a day the Parliament published nothing for as no vote', () => {
    expect(
      readDecisionsFile({
        file: { path: 'decisions', text: '' },
        memberIds: [CANDIDATE]
      })
    ).toEqual({ data: [], status: 'success' })
  })
})
