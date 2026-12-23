import { describe, expect, test } from 'vitest'

import { officialRollCallDocumentUrl } from './official-urls'

const DOCUMENTS =
  'https://www.europarl.europa.eu/RegData/seance_pleniere/proces_verbal'

describe('officialRollCallDocumentUrl', () => {
  test.each([
    {
      date: '2023-09-14',
      document: '2023/09-14/liste_presence/P9_PV(2023)09-14(RCV)_XC.pdf',
      edition: 'the one document of all languages'
    },
    {
      date: '2023-10-02',
      document: '2023/10-02/liste_presence/P9_PV(2023)10-02(RCV)_FR.pdf',
      edition: 'the French document'
    }
  ])('links a vote of $date to $edition', ({ date, document }) => {
    expect(officialRollCallDocumentUrl({ date, term: 9 })).toBe(
      `${DOCUMENTS}/${document}`
    )
  })
})
