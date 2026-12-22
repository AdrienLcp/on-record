/** How the Parliament publishes the roll-call votes of a term. */
type RollCallPublication =
  /** One JSON per sitting from the Open Data API, members by public number. */
  | 'open-data-api'
  /** One XML per sitting day, members by a number internal to these files. */
  | 'roll-call-files'

/** A parliamentary term whose roll-call votes the ingest reads. */
export type ParliamentTerm = {
  from: string
  number: number
  publication: RollCallPublication
  /** `null` while the term runs. */
  to: string | null
}

/**
 * The terms read, oldest first. The 6th (2004–2009) and earlier are published
 * as PDF only and are not read.
 */
export const parliamentTerms: readonly ParliamentTerm[] = [
  {
    from: '2009-07-14',
    number: 7,
    publication: 'roll-call-files',
    to: '2014-06-30'
  },
  {
    from: '2014-07-01',
    number: 8,
    publication: 'roll-call-files',
    to: '2019-07-01'
  },
  {
    from: '2019-07-02',
    number: 9,
    publication: 'open-data-api',
    to: '2024-07-15'
  },
  { from: '2024-07-16', number: 10, publication: 'open-data-api', to: null }
]

/** A term that ended: its votes no longer change and are read once. */
export type ClosedTerm = ParliamentTerm & { to: string }

const isClosedTerm = (term: ParliamentTerm): term is ClosedTerm =>
  term.to !== null

export const closedTerms: readonly ClosedTerm[] =
  parliamentTerms.filter(isClosedTerm)

export const closedTermNumbers: readonly number[] = closedTerms.map(
  (term) => term.number
)

export const runningTerms: readonly ParliamentTerm[] = parliamentTerms.filter(
  (term) => !isClosedTerm(term)
)

/** ISO dates sort as text, so a day is within a term when it sorts between its ends. */
export const isWithinTerm = (term: ParliamentTerm, day: string): boolean =>
  term.from <= day && (term.to === null || day <= term.to)

/** The term a sitting day belongs to; `null` before the first term read. */
export const termOfDay = (day: string): ParliamentTerm | null =>
  parliamentTerms.find((term) => isWithinTerm(term, day)) ?? null
