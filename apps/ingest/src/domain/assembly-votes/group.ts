import { Result } from '@adrienlcp/result'

import type { Group } from '@on-record/protocol/assembly/group.ts'
import type { OrganId } from '@on-record/protocol/assembly/official-ids.ts'

import type { ArchiveFile } from '@/domain/assembly-votes/archive-file.ts'
import {
  isLegislatureGroupFile,
  type RawGroup,
  rawGroupFileSchema
} from '@/domain/assembly-votes/raw-organ.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { checkRaw, parseJsonText } from '@/domain/raw-parsing.ts'

/** A group's organ file → the published group. */
export const toGroup = (organ: RawGroup): Group => ({
  color: organ.couleurAssociee,
  from: organ.viMoDe.dateDebut,
  id: organ.uid,
  name: organ.libelle,
  shortName: organ.libelleAbrege,
  to: organ.viMoDe.dateFin
})

/**
 * The political groups of one legislature among organ files, oldest first.
 * When two files hold the same group, the first one wins.
 */
export const readGroups = ({
  legislatureCode,
  organFiles
}: {
  legislatureCode: string
  organFiles: readonly ArchiveFile[]
}): Result<Group[], IngestError> => {
  const groupsById = new Map<OrganId, Group>()
  for (const file of organFiles) {
    const json = parseJsonText(file.text, file.path)
    if (json.status === 'failure') return json
    if (!isLegislatureGroupFile(json.data, legislatureCode)) continue
    const group = checkRaw(json.data, rawGroupFileSchema, file.path)
    if (group.status === 'failure') return group
    if (!groupsById.has(group.data.organe.uid)) {
      groupsById.set(group.data.organe.uid, toGroup(group.data.organe))
    }
  }
  return Result.success(
    [...groupsById.values()].toSorted(
      (left, right) =>
        left.from.localeCompare(right.from) || left.id.localeCompare(right.id)
    )
  )
}
