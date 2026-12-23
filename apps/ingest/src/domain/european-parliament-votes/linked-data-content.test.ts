import { describe, expect, it } from 'vitest'

import { isSameLinkedData } from '@/domain/european-parliament-votes/linked-data-content.ts'

const answer = (decisions: string[], labels: object) =>
  JSON.stringify({
    data: [{ activity_label: labels, consists_of: decisions, id: 'vote-1' }]
  })

describe('isSameLinkedData', () => {
  it('[european-parliament] takes two answers that list the same things in another order as the same', () => {
    expect(
      isSameLinkedData(
        answer(['decision-1', 'decision-2'], {
          en: 'The bill',
          fr: 'Le texte'
        }),
        answer(['decision-2', 'decision-1'], { en: 'The bill', fr: 'Le texte' })
      )
    ).toBe(true)
  })

  it('[european-parliament] sees a list that gained an item, or a label that changed', () => {
    const published = answer(['decision-1'], { fr: 'Le texte' })

    expect(
      isSameLinkedData(
        published,
        answer(['decision-1', 'decision-2'], { fr: 'Le texte' })
      )
    ).toBe(false)
    expect(
      isSameLinkedData(published, answer(['decision-1'], { fr: 'Le projet' }))
    ).toBe(false)
  })

  it('[european-parliament] takes a list of one written as its item, and an empty list left out, as the same', () => {
    const member = (address: unknown, firstMembership: object) =>
      JSON.stringify({
        data: [
          {
            hasEmail: address,
            hasMembership: [
              { ...firstMembership, id: 'membership-1' },
              { id: 'membership-2' }
            ],
            id: 'person-1'
          }
        ]
      })

    expect(
      isSameLinkedData(
        member(['mailto:member@example.org'], { contactPoint: [] }),
        member('mailto:member@example.org', {})
      )
    ).toBe(true)
    expect(
      isSameLinkedData(
        member(['mailto:member@example.org'], {}),
        member('mailto:other@example.org', {})
      )
    ).toBe(false)
  })

  it('[european-parliament] takes nothing published and a first answer as different', () => {
    expect(isSameLinkedData('', answer([], {}))).toBe(false)
  })
})
