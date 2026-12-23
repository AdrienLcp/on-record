import type { EuropeanParliamentMemberId } from './member-record'

/** A person whose roll-call votes at the European Parliament are published. */
export type ListedMember = {
  /** The public number, the one of `europarl.europa.eu/meps/<id>`. */
  id: EuropeanParliamentMemberId
  /**
   * The number the roll-call files of the 7th and 8th terms give the member,
   * which no published table maps to the public one. `null` for a member who
   * did not sit before July 2019.
   */
  rollCallFileId: string | null
}

/**
 * The declared candidates of the 2027 presidential election who sat in the
 * European Parliament. Every sitting is read whole, so a candidate is one
 * line here; a change to this list needs the closed terms frozen again.
 */
export const presidentialCandidateMembers = [
  { id: '197694', rollCallFileId: null }, // Raphaël Glucksmann
  { id: '28210', rollCallFileId: '5332' }, // Marine Le Pen
  { id: '96742', rollCallFileId: '5916' }, // Jean-Luc Mélenchon
  { id: '110977', rollCallFileId: '6474' } // Florian Philippot
] as const satisfies readonly ListedMember[]

/** Someone whose European Parliament record is published: no other number has a file. */
export type PresidentialCandidateMemberId =
  (typeof presidentialCandidateMembers)[number]['id']

export const presidentialCandidateMemberIds: readonly EuropeanParliamentMemberId[] =
  presidentialCandidateMembers.map(({ id }) => id)
