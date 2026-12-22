import type { EuropeanParliamentMemberId } from '@on-record/protocol/european-parliament/member-record.ts'

import type { ClosedTerm } from '@/domain/european-parliament-votes/parliament-terms.ts'

const OPEN_DATA_API_URL = 'https://data.europarl.europa.eu/api/v2'

/** The API answers in several formats; the ingest reads JSON-LD. */
const JSON_LD_FORMAT = `format=${encodeURIComponent('application/ld+json')}`

/** More than a year's meetings, so that one request lists them all. */
const MEETINGS_PAGE_SIZE = 500

const ROLL_CALL_FILES_URL =
  'https://www.europarl.europa.eu/RegData/seance_pleniere/proces_verbal'

/** The plenary sittings of one year, past and scheduled. */
export const meetingsUrl = (year: number): string =>
  `${OPEN_DATA_API_URL}/meetings?year=${year}&${JSON_LD_FORMAT}&offset=0&limit=${MEETINGS_PAGE_SIZE}`

const sittingUrl = (day: string): string =>
  `${OPEN_DATA_API_URL}/meetings/MTG-PL-${day}`

/** Every decision of one sitting, roll calls with their voters. */
export const decisionsUrl = (day: string): string =>
  `${sittingUrl(day)}/decisions?${JSON_LD_FORMAT}`

/** The texts put to the vote on one sitting day, with their French titles. */
export const voteResultsUrl = (day: string): string =>
  `${sittingUrl(day)}/vote-results?${JSON_LD_FORMAT}`

export const memberUrl = (memberId: EuropeanParliamentMemberId): string =>
  `${OPEN_DATA_API_URL}/meps/${memberId}?${JSON_LD_FORMAT}`

/** `P7_PV(2010)10-20(RCV)_XC.xml`: the roll calls of one sitting day of the 7th or 8th term. */
export const rollCallFileName = (term: ClosedTerm, day: string): string =>
  `P${term.number}_PV(${day.slice(0, 4)})${day.slice(5)}(RCV)_XC.xml`

export const rollCallFileUrl = (term: ClosedTerm, day: string): string =>
  `${ROLL_CALL_FILES_URL}/${day.slice(0, 4)}/${day.slice(5)}/liste_presence/${rollCallFileName(term, day)}`

/**
 * What the sources page cites the votes since July 2019 under: one line for
 * the API, whose files are one per sitting, linked to the page that presents
 * it since the API has no address a reader can open.
 */
export const openDataApiSource = {
  id: 'european-parliament-votes',
  url: 'https://data.europarl.europa.eu/fr/developer-corner/opendata-api'
} as const

/**
 * What the sources page cites the votes of July 2009 to July 2019 under: the
 * page the Parliament lists its minutes on, their folder refusing a visit.
 */
export const rollCallFilesSource = {
  id: 'european-parliament-roll-call-files',
  url: 'https://www.europarl.europa.eu/plenary/fr/votes.html'
} as const
