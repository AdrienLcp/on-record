import type { DeputyId } from '@on-record/protocol/assembly/official-ids.ts'

/**
 * The declared candidates of the 2027 presidential election who sat in a
 * closed legislature the ingest reads: the people whose ballots there are
 * published. The zips are read whole, so a candidate is one line here.
 */
export const presidentialCandidateDeputyIds: readonly DeputyId[] = [
  'PA722190', // Gabriel Attal
  'PA335999', // Delphine Batho
  'PA642935', // Olivier Becht
  'PA1206', // Nicolas Dupont-Aignan
  'PA1838', // Jean Lassalle
  'PA720614', // Marine Le Pen
  'PA2150', // Jean-Luc Mélenchon
  'PA720692' // Fabien Roussel
]
