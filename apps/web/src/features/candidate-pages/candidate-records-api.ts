import { closedLegislatureRecordSchema } from '@on-record/protocol/assembly/closed-legislature-record'
import type { PresidentialCandidateDeputyId } from '@on-record/protocol/assembly/presidential-candidate-deputies'
import { datasetPaths } from '@on-record/protocol/datasets'
import { europeanParliamentRecordSchema } from '@on-record/protocol/european-parliament/member-record'
import type { PresidentialCandidateMemberId } from '@on-record/protocol/european-parliament/presidential-candidate-members'

import { createDatasetReader } from '@/infrastructure/api/datasets-api'

const readClosedLegislatureRecord = createDatasetReader(
  closedLegislatureRecordSchema
)

const readEuropeanParliamentRecord = createDatasetReader(
  europeanParliamentRecordSchema
)

/** A candidate's own votes in the Assemblée's 15th and 16th legislatures. */
export const fetchClosedLegislatureRecord = ({
  deputyId,
  signal
}: {
  deputyId: PresidentialCandidateDeputyId
  signal: AbortSignal
}) =>
  readClosedLegislatureRecord({
    path: datasetPaths.closedLegislatureRecord(deputyId),
    signal
  })

/** A candidate's own votes at the European Parliament since July 2009. */
export const fetchEuropeanParliamentRecord = ({
  memberId,
  signal
}: {
  memberId: PresidentialCandidateMemberId
  signal: AbortSignal
}) =>
  readEuropeanParliamentRecord({
    path: datasetPaths.europeanParliamentRecord(memberId),
    signal
  })
