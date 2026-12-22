import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

import { Result } from '@adrienlcp/result'

import type { IngestError } from '@/domain/ingest-errors.ts'

const run = promisify(execFile)

const CURL_TIMEOUT_SECONDS = '600'
const HTTP_OK = '200'
const HTTP_NOT_FOUND = '404'

/**
 * Downloads a file with the machine's `curl`; `null` when the server answers
 * 404. For the one publisher whose file server refuses Node's `fetch` by its
 * `User-Agent` and serves curl: the European Parliament's `/RegData/`. The
 * request goes out as curl, under its own name.
 */
export const downloadWithCurl = async (
  url: string
): Promise<Result<Uint8Array | null, IngestError>> => {
  const downloadFailure = (reason: string) =>
    Result.failure({
      code: 'download_failed',
      reason,
      url
    } satisfies IngestError)
  let folder: string | null = null
  try {
    folder = await mkdtemp(join(tmpdir(), 'on-record-download-'))
    const file = join(folder, 'download')
    const { stdout: status } = await run('curl', [
      '--silent',
      '--show-error',
      '--max-time',
      CURL_TIMEOUT_SECONDS,
      '--output',
      file,
      '--write-out',
      '%{http_code}',
      url
    ])
    if (status === HTTP_NOT_FOUND) return Result.success(null)
    if (status !== HTTP_OK) return downloadFailure(`HTTP ${status}`)
    return Result.success(new Uint8Array(await readFile(file)))
  } catch (error) {
    return downloadFailure(String(error))
  } finally {
    if (folder !== null) await rm(folder, { force: true, recursive: true })
  }
}
