/** The languages a vote's label is read in: French, or English where a sitting has no French label. */
export type TitleLanguage = 'en' | 'fr'

/** The time of the vote, which some files append to its label: ` 13/12/2017 13:06:38.000`. */
const TRAILING_VOTE_TIME = / \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}\.\d{3}$/

/** A vote's label without the time some files append to it. */
export const withoutVoteTime = (label: string): string =>
  label.trim().replace(TRAILING_VOTE_TIME, '')
