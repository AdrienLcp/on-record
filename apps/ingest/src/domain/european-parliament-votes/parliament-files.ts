import { join } from 'node:path'

import { Result } from '@adrienlcp/result'
import type { z } from 'zod'

import type { EuropeanParliamentMemberId } from '@on-record/protocol/european-parliament/member-record.ts'

import {
  decisionsUrl,
  meetingsUrl,
  memberUrl,
  rollCallFileName,
  rollCallFileUrl,
  voteResultsUrl
} from '@/domain/european-parliament-votes/european-parliament-sources.ts'
import { isSameLinkedData } from '@/domain/european-parliament-votes/linked-data-content.ts'
import type { ParliamentFile } from '@/domain/european-parliament-votes/parliament-file.ts'
import type { ClosedTerm } from '@/domain/european-parliament-votes/parliament-terms.ts'
import { rawDecisionsFileSchema } from '@/domain/european-parliament-votes/raw-decisions.ts'
import { rawMeetingsFileSchema } from '@/domain/european-parliament-votes/raw-meetings.ts'
import { rawMemberFileSchema } from '@/domain/european-parliament-votes/raw-member.ts'
import { rawVoteResultsFileSchema } from '@/domain/european-parliament-votes/vote-subject.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { parseRawJson } from '@/domain/raw-parsing.ts'
import { isSameContent } from '@/domain/source-version.ts'
import { downloadWithCurl } from '@/infrastructure/curl-download.ts'
import {
  readCachedArchive,
  readCachedArchiveSavedAt,
  readCachedValidators,
  writeCachedArchive
} from '@/infrastructure/download-cache.ts'
import {
  keepImmutableFile,
  readCachedImmutableFile
} from '@/infrastructure/immutable-file-cache.ts'
import {
  decodeTextFile,
  downloadArchive
} from '@/infrastructure/open-data-client.ts'
import { pauseBetweenParliamentRequests } from '@/infrastructure/request-pace.ts'

const CACHE_FOLDER = 'european-parliament'

/**
 * A file of the Open Data API with the folder its copy is cached in. The
 * cache names a file after the last segment of its address, which every
 * sitting and every year shares: each has a folder of its own.
 */
export type ApiFile = { cacheDir: string; schema: z.ZodType; url: string }

export const memberFile = (
  cacheDir: string,
  memberId: EuropeanParliamentMemberId
): ApiFile => ({
  cacheDir: join(cacheDir, CACHE_FOLDER, 'members'),
  schema: rawMemberFileSchema,
  url: memberUrl(memberId)
})

export const meetingsFile = (cacheDir: string, year: number): ApiFile => ({
  cacheDir: join(cacheDir, CACHE_FOLDER, `meetings-${year}`),
  schema: rawMeetingsFileSchema,
  url: meetingsUrl(year)
})

const sittingCacheDir = (cacheDir: string, day: string): string =>
  join(cacheDir, CACHE_FOLDER, 'sittings', day)

export const decisionsFile = (cacheDir: string, day: string): ApiFile => ({
  cacheDir: sittingCacheDir(cacheDir, day),
  schema: rawDecisionsFileSchema,
  url: decisionsUrl(day)
})

export const voteResultsFile = (cacheDir: string, day: string): ApiFile => ({
  cacheDir: sittingCacheDir(cacheDir, day),
  schema: rawVoteResultsFileSchema,
  url: voteResultsUrl(day)
})

/** A new version of a file the ingest could not read, and the copy kept in its place. */
export type RefusedParliamentFile = {
  error: IngestError
  /** `null` when there was no copy to keep: the file is left out of the run. */
  keptCopySavedAt: Temporal.Instant | null
}

type ApiFileAnswer =
  | { status: 'changed' | 'unchanged' }
  | { status: 'unreachable' }
  | { refusal: RefusedParliamentFile; status: 'refused' }

/** The API answers 404 for a sitting day it has no decision of. */
const isNothingPublished = (error: IngestError): boolean =>
  error.code === 'download_failed' && error.reason === 'HTTP 404'

const NOTHING_PUBLISHED = new Uint8Array()

export const isCached = async ({
  cacheDir,
  url
}: ApiFile): Promise<Result<boolean, IngestError>> => {
  const validators = await readCachedValidators(cacheDir, url)
  if (validators.status === 'failure') return validators
  return Result.success(validators.data !== null)
}

const textOf = (bytes: Uint8Array): string => new TextDecoder().decode(bytes)

/** Whether the cached copy already says what the answer says, byte for byte or list for list. */
const saysTheSame = ({
  cached,
  downloaded
}: {
  cached: Uint8Array
  downloaded: Uint8Array
}): boolean =>
  isSameContent({ cached, downloaded }) ||
  isSameLinkedData(textOf(cached), textOf(downloaded))

/**
 * Asks the API for one file and brings its cached copy up to date. The API
 * sends no `ETag` and ignores `If-Modified-Since`, so the whole file comes
 * back each time and its content tells whether it changed. A file the
 * publisher does not serve, or one that does not read, leaves the cached
 * copy as it is.
 */
export const askForApiFile = async (
  file: ApiFile
): Promise<Result<ApiFileAnswer, IngestError>> => {
  const { cacheDir, schema, url } = file
  const hadCopy = await isCached(file)
  if (hadCopy.status === 'failure') return hadCopy
  const download = await downloadArchive(url, null)
  await pauseBetweenParliamentRequests()
  if (download.status === 'failure' && !isNothingPublished(download.error)) {
    return Result.success({ status: 'unreachable' })
  }
  const downloaded =
    download.status === 'success' && download.data.status === 'downloaded'
      ? download.data
      : {
          bytes: NOTHING_PUBLISHED,
          validators: { etag: null, lastModified: null }
        }

  if (hadCopy.data) {
    const cached = await readCachedArchive(cacheDir, url)
    if (cached.status === 'failure') return cached
    if (saysTheSame({ cached: cached.data, downloaded: downloaded.bytes })) {
      return Result.success({ status: 'unchanged' })
    }
  }
  if (downloaded.bytes.byteLength > 0) {
    const text = decodeTextFile({
      bytes: downloaded.bytes,
      encoding: 'utf-8',
      url
    })
    const checked =
      text.status === 'failure' ? text : parseRawJson(text.data, schema, url)
    if (checked.status === 'failure') {
      const savedAt = hadCopy.data
        ? await readCachedArchiveSavedAt(cacheDir, url)
        : null
      if (savedAt?.status === 'failure') return savedAt
      return Result.success({
        refusal: {
          error: checked.error,
          keptCopySavedAt: savedAt?.data ?? null
        },
        status: 'refused'
      })
    }
  }
  const written = await writeCachedArchive({ ...downloaded, cacheDir, url })
  if (written.status === 'failure') return written
  return Result.success({ status: 'changed' })
}

/** The cached copy of an API file; `null` when it was never read. */
export const readApiFile = async (
  file: ApiFile
): Promise<Result<ParliamentFile | null, IngestError>> => {
  const { cacheDir, url } = file
  const hasCopy = await isCached(file)
  if (hasCopy.status === 'failure') return hasCopy
  if (!hasCopy.data) return Result.success(null)
  const bytes = await readCachedArchive(cacheDir, url)
  if (bytes.status === 'failure') return bytes
  const text = decodeTextFile({ bytes: bytes.data, encoding: 'utf-8', url })
  if (text.status === 'failure') return text
  return Result.success({ path: url, text: text.data })
}

/** Reads an API file once: a cached copy is never asked for again. */
export const readApiFileOnce = async (
  file: ApiFile
): Promise<Result<ParliamentFile, IngestError>> => {
  const hasCopy = await isCached(file)
  if (hasCopy.status === 'failure') return hasCopy
  if (!hasCopy.data) {
    const answer = await askForApiFile(file)
    if (answer.status === 'failure') return answer
    if (answer.data.status === 'refused') {
      return Result.failure(answer.data.refusal.error)
    }
    if (answer.data.status === 'unreachable') {
      return Result.failure({
        code: 'download_failed',
        reason: 'the Parliament did not serve the file',
        url: file.url
      })
    }
  }
  const cached = await readApiFile(file)
  if (cached.status === 'failure') return cached
  return Result.success(cached.data ?? { path: file.url, text: '' })
}

/** A roll-call file of the 7th or 8th term, downloaded once and kept. */
export const readRollCallFileOnce = async ({
  cacheDir,
  day,
  term
}: {
  cacheDir: string
  day: string
  term: ClosedTerm
}): Promise<Result<ParliamentFile, IngestError>> => {
  const rollCallsDir = join(cacheDir, CACHE_FOLDER, 'roll-calls')
  const fileName = rollCallFileName(term, day)
  const url = rollCallFileUrl(term, day)
  const cached = await readCachedImmutableFile(rollCallsDir, fileName)
  if (cached.status === 'failure') return cached
  let bytes = cached.data
  if (bytes === null) {
    const downloaded = await downloadWithCurl(url)
    await pauseBetweenParliamentRequests()
    if (downloaded.status === 'failure') return downloaded
    if (downloaded.data === null) {
      return Result.failure({
        code: 'download_failed',
        reason: 'HTTP 404',
        url
      })
    }
    bytes = downloaded.data
    const kept = await keepImmutableFile({
      bytes,
      cacheDir: rollCallsDir,
      fileName
    })
    if (kept.status === 'failure') return kept
  }
  const text = decodeTextFile({ bytes, encoding: 'utf-8', url })
  if (text.status === 'failure') return text
  return Result.success({ path: url, text: text.data })
}
