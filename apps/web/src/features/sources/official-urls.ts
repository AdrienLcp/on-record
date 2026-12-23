import type { DeputyId } from '@on-record/protocol/assembly/official-ids'
import type { EuropeanParliamentMemberId } from '@on-record/protocol/european-parliament/member-record'
import type { SenateScrutinNumber } from '@on-record/protocol/senate/senate-scrutin-number'
import type { Senator } from '@on-record/protocol/senate/senator'
import { withoutAccents } from '@on-record/protocol/without-accents'

import type { IsoDay } from '@/helpers/iso-day'

const ASSEMBLY_ORIGIN = 'https://www.assemblee-nationale.fr'

const SENATE_ORIGIN = 'https://www.senat.fr'

const EUROPEAN_PARLIAMENT_ORIGIN = 'https://www.europarl.europa.eu'

/** The licence every page cites, as the open-data portal links it. */
export const OPEN_LICENCE_URL =
  'https://www.etalab.gouv.fr/licence-ouverte-open-licence/'

export const OPEN_DATA_URL = 'https://data.assemblee-nationale.fr/'

export const SENATE_OPEN_DATA_URL = 'https://data.senat.fr/'

export const HATVP_OPEN_DATA_URL = 'https://www.hatvp.fr/open-data/'

/** The notice the European Parliament's site puts its own files under. */
export const EUROPEAN_PARLIAMENT_NOTICE_URL = `${EUROPEAN_PARLIAMENT_ORIGIN}/legal-notice/fr/`

export const officialScrutinUrl = ({
  legislature,
  scrutinNumber
}: {
  legislature: number
  scrutinNumber: number
}): string => `${ASSEMBLY_ORIGIN}/dyn/${legislature}/scrutins/${scrutinNumber}`

export const officialLegislativeFileUrl = ({
  legislature,
  legislativeFileId
}: {
  legislature: number
  legislativeFileId: string
}): string =>
  `${ASSEMBLY_ORIGIN}/dyn/${legislature}/dossiers/${legislativeFileId}`

export const officialDeputyUrl = (deputyId: DeputyId): string =>
  `${ASSEMBLY_ORIGIN}/dyn/deputes/${deputyId}`

/** `officialPath` as ingest builds it: `1906A/AN/2194`, `0324C/CION_FIN/CF12`. */
export const officialAmendmentUrl = ({
  legislature,
  officialPath
}: {
  legislature: number
  officialPath: string
}): string =>
  `${ASSEMBLY_ORIGIN}/dyn/${legislature}/amendements/${officialPath}`

export const officialSenateScrutinUrl = ({
  number,
  session
}: SenateScrutinNumber): string =>
  `${SENATE_ORIGIN}/scrutin-public/${session}/scr${session}-${number}.html`

/** `id` as ingest reads it from the Senate: `pjl25-689`, `plfss2026`. */
export const officialSenateLegislativeFileUrl = (id: string): string =>
  `${SENATE_ORIGIN}/dossier-legislatif/${id}.html`

/** Names folded the way senat.fr spells its pages: `delcros_bernard14034l`. */
const senateSlugOf = (words: string): string =>
  withoutAccents(words)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')

export const officialSenatorUrl = (
  senator: Pick<Senator, 'firstName' | 'id' | 'lastName'>
): string =>
  `${SENATE_ORIGIN}/senateur/${senateSlugOf(`${senator.lastName}_${senator.firstName}`)}${senator.id.toLowerCase()}.html`

export const officialEuropeanParliamentMemberUrl = (
  memberId: EuropeanParliamentMemberId
): string => `${EUROPEAN_PARLIAMENT_ORIGIN}/meps/fr/${memberId}`

/** From this sitting on, the Parliament publishes one document a language. */
const FIRST_DAY_WITH_FRENCH_DOCUMENTS = '2023-10-02'

/**
 * The document of one sitting day's roll-call votes: the Parliament has no
 * page for a single vote, which bears its number in there.
 */
export const officialRollCallDocumentUrl = ({
  date,
  term
}: {
  date: IsoDay
  term: number
}): string => {
  const year = date.slice(0, 4)
  const monthAndDay = date.slice(5)
  const edition = date >= FIRST_DAY_WITH_FRENCH_DOCUMENTS ? 'FR' : 'XC'

  return `${EUROPEAN_PARLIAMENT_ORIGIN}/RegData/seance_pleniere/proces_verbal/${year}/${monthAndDay}/liste_presence/P${term}_PV(${year})${monthAndDay}(RCV)_${edition}.pdf`
}
