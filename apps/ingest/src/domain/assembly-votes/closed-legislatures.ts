import { OPEN_DATA_REPOSITORY_URL } from '@/domain/assembly-votes/assembly-sources.ts'
import type { OpenDataSource } from '@/domain/open-data-source.ts'
import { validateJsonArchive } from '@/infrastructure/raw-file-validators.ts'

/** Scrutin numbers of one legislature, both ends included. */
type ScrutinSpan = { first: number; last: number }

/** A legislature that ended: its scrutins zip no longer changes. */
export type ClosedLegislature = {
  /**
   * The scrutins where each group's president cast the votes of all its
   * members, a deputy voting otherwise only by saying so beforehand
   * (Conférence des présidents of 17 March 2020). `null` when there were none.
   */
  groupPresidentVotes: ScrutinSpan | null
  number: number
  source: OpenDataSource
}

export const closedLegislatures: readonly ClosedLegislature[] = [
  {
    groupPresidentVotes: { first: 2733, last: 2762 },
    number: 15,
    source: {
      id: 'assembly-scrutins-15',
      url: `${OPEN_DATA_REPOSITORY_URL}/15/loi/scrutins/Scrutins_XV.json.zip`,
      validate: validateJsonArchive
    }
  },
  {
    groupPresidentVotes: null,
    number: 16,
    source: {
      id: 'assembly-scrutins-16',
      url: `${OPEN_DATA_REPOSITORY_URL}/16/loi/scrutins/Scrutins.json.zip`,
      validate: validateJsonArchive
    }
  }
]
