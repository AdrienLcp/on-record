import { describe, expect, it } from 'vitest'

import {
  documentIdsOf,
  readVoteResultsFile,
  subjectOf,
  type VoteResult
} from '@/domain/european-parliament-votes/vote-subject.ts'

const resolution: VoteResult = {
  documentIds: ['B-9-2019-0187', 'B-9-2019-0188'],
  id: 'eli/dl/event/VOT-ITM-842184',
  subject: 'Situation en Bolivie'
}
const trade: VoteResult = {
  documentIds: ['A-9-2019-0038'],
  id: 'eli/dl/event/VOT-ITM-842190',
  subject: 'Accord UE/États-Unis'
}

describe('documentIdsOf', () => {
  it('[european-parliament] writes a cited document as the vote results do', () => {
    expect(documentIdsOf('Rapport Gräßle A7-0263/2010 - Résolution')).toEqual([
      'A-7-2010-0263'
    ])
  })

  it('[european-parliament] reads a joint motion as the first motion it replaces', () => {
    expect(documentIdsOf('RC-B9-0187/2019 - Am 1')).toEqual(['B-9-2019-0187'])
  })
})

describe('subjectOf', () => {
  it('[european-parliament] finds the text by a document the label cites', () => {
    expect(
      subjectOf({ title: 'RC-B9-0187/2019 - Am 1', voteResultIds: [] }, [
        resolution,
        trade
      ])
    ).toBe('Situation en Bolivie')
  })

  it('[european-parliament] prefers the vote result the file ties the vote to', () => {
    expect(
      subjectOf(
        { title: 'RC-B9-0187/2019 - Am 1', voteResultIds: [trade.id] },
        [resolution, trade]
      )
    ).toBe('Accord UE/États-Unis')
  })

  it('[european-parliament] gives no title when two texts answer', () => {
    const otherTextOfTheSameDocument = {
      ...trade,
      documentIds: resolution.documentIds
    }
    expect(
      subjectOf({ title: 'B9-0187/2019 - § 2', voteResultIds: [] }, [
        resolution,
        otherTextOfTheSameDocument
      ])
    ).toBeNull()
  })

  it('[european-parliament] gives no title to a vote whose label cites no document', () => {
    expect(
      subjectOf({ title: 'Élection de la Commission', voteResultIds: [] }, [
        resolution
      ])
    ).toBeNull()
  })
})

describe('readVoteResultsFile', () => {
  const VOTE_RESULTS = 'def/ep-activities/PLENARY_VOTE_RESULTS'
  const read = (results: object[]) =>
    readVoteResultsFile({
      path: 'vote-results',
      text: JSON.stringify({ data: results })
    })

  it('[european-parliament] keeps the texts with one French title, and their documents', () => {
    expect(
      read([
        {
          activity_label: { fr: 'Situation en Bolivie' },
          based_on_a_realization_of: ['eli/dl/doc/B-9-2019-0187'],
          had_activity_type: VOTE_RESULTS,
          id: 'item-1'
        },
        {
          activity_label: { fr: ['Biélorussie', 'Éthiopie'] },
          had_activity_type: VOTE_RESULTS,
          id: 'item-2'
        },
        { had_activity_type: VOTE_RESULTS, id: 'item-3' },
        {
          activity_label: { fr: '§ 6' },
          had_activity_type: 'def/ep-activities/REQUEST_VOTE_SPLIT',
          id: 'item-4'
        }
      ])
    ).toEqual({
      data: [
        {
          documentIds: ['B-9-2019-0187'],
          id: 'item-1',
          subject: 'Situation en Bolivie'
        }
      ],
      status: 'success'
    })
  })
})
