import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import type { ParliamentFile } from '@/domain/european-parliament-votes/parliament-file.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { parseRawJson } from '@/domain/raw-parsing.ts'

/**
 * `MTG-PL-2026-11-26`: a plenary sitting, among the meetings the API lists.
 * The day is read from this identifier: the list of 2019 gives its dates
 * under another key and in another shape than the later years'.
 */
const PLENARY_SITTING_ID = /^MTG-PL-(\d{4}-\d{2}-\d{2})$/

export const rawMeetingsFileSchema = z.object({
  data: z.array(z.object({ activity_id: z.string().optional() }))
})

/** The plenary sitting days of one year, as the Open Data API lists them, future ones included. */
export const readMeetingsFile = (
  file: ParliamentFile
): Result<string[], IngestError> => {
  if (file.text === '') return Result.success([])
  const raw = parseRawJson(file.text, rawMeetingsFileSchema, file.path)
  if (raw.status === 'failure') return raw
  return Result.success(
    raw.data.data.flatMap((meeting) => {
      const day = meeting.activity_id?.match(PLENARY_SITTING_ID)?.[1]
      return day === undefined ? [] : [day]
    })
  )
}
