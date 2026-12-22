import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync, gzipSync } from 'node:zlib'

import { Result } from '@adrienlcp/result'

import type { IngestError } from '@/domain/ingest-errors.ts'

/** A gzipped JSON file of the repository, parsed; its shape is the caller's to check. */
export const readGzipJsonFile = async (
  path: string
): Promise<Result<unknown, IngestError>> => {
  try {
    const json: unknown = JSON.parse(
      gunzipSync(await readFile(path)).toString('utf-8')
    )
    return Result.success(json)
  } catch (error) {
    return Result.failure({
      code: 'invalid_raw_file',
      issues: String(error),
      path
    })
  }
}

export const writeGzipJsonFile = async (
  path: string,
  value: unknown
): Promise<Result<void, IngestError>> => {
  try {
    await writeFile(path, gzipSync(JSON.stringify(value)))
    return Result.success()
  } catch (error) {
    return Result.failure({ code: 'write_failed', path, reason: String(error) })
  }
}
