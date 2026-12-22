import { OPEN_LICENCE_URL } from './official-urls'

/** A licence a source is published under, as the sources page cites it. */
export type SourceLicence = {
  name: 'licenceOuverte'
  url: string
}

const LICENCE_OUVERTE: SourceLicence = {
  name: 'licenceOuverte',
  url: OPEN_LICENCE_URL
}

/**
 * What the sources page says about each file ingest reads, keyed by the id
 * ingest writes into `meta.json`. A source missing here still shows its file
 * and date, under its file name and without a licence line.
 */
const SOURCE_LICENCES = {
  'assembly-amendments': LICENCE_OUVERTE,
  'assembly-current-deputies': LICENCE_OUVERTE,
  'assembly-deputies-history': LICENCE_OUVERTE,
  'assembly-legislative-files': LICENCE_OUVERTE,
  'assembly-scrutins': LICENCE_OUVERTE,
  'assembly-scrutins-15': LICENCE_OUVERTE,
  'assembly-scrutins-16': LICENCE_OUVERTE,
  'constituency-contours': LICENCE_OUVERTE,
  'hatvp-declarations': LICENCE_OUVERTE,
  'insee-commune-moves': LICENCE_OUVERTE,
  'insee-communes': LICENCE_OUVERTE,
  'insee-overseas-communes': LICENCE_OUVERTE,
  'interior-commune-constituencies': LICENCE_OUVERTE,
  'laposte-postcodes': LICENCE_OUVERTE,
  'senate-dosleg': LICENCE_OUVERTE,
  'senate-senators': LICENCE_OUVERTE
} as const satisfies Record<string, SourceLicence>

export type CataloguedSourceId = keyof typeof SOURCE_LICENCES

export const isCataloguedSource = (id: string): id is CataloguedSourceId =>
  id in SOURCE_LICENCES

export const licenceOf = (id: CataloguedSourceId): SourceLicence =>
  SOURCE_LICENCES[id]

/** Every catalogued source, one per file ingest reads: what the sources list holds. */
export const CATALOGUED_SOURCES: readonly CataloguedSourceId[] =
  Object.keys(SOURCE_LICENCES).filter(isCataloguedSource)
