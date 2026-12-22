import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import type { ParliamentFile } from '@/domain/european-parliament-votes/parliament-file.ts'
import type { RollCallVote } from '@/domain/european-parliament-votes/roll-call-vote.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { parseRawJson } from '@/domain/raw-parsing.ts'

/** A text put to the vote on one sitting day, as the Parliament's vote results name it. */
export type VoteResult = {
  /** The documents voted on, as the results write them: `A-7-2010-0263`. */
  documentIds: string[]
  id: string
  /** The text's title in French. */
  subject: string
}

const VOTE_RESULT_TYPE = 'def/ep-activities/PLENARY_VOTE_RESULTS'

const rawVoteResultSchema = z.object({
  /** A list when the results put several texts under one entry. */
  activity_label: z
    .object({ fr: z.union([z.string(), z.array(z.string())]).optional() })
    .optional(),
  based_on_a_realization_of: z.array(z.string()).optional(),
  had_activity_type: z.string().optional(),
  id: z.string()
})

export const rawVoteResultsFileSchema = z.object({
  data: z.array(rawVoteResultSchema)
})

/** `eli/dl/doc/A-7-2010-0263` → `A-7-2010-0263`. */
const lastSegmentOf = (reference: string): string =>
  reference.slice(reference.lastIndexOf('/') + 1)

/**
 * The texts voted on one sitting day. An entry with no French title, or with
 * several, is left out: it could not tell which text a vote is about.
 */
export const readVoteResultsFile = (
  file: ParliamentFile
): Result<VoteResult[], IngestError> => {
  if (file.text === '') return Result.success([])
  const raw = parseRawJson(file.text, rawVoteResultsFileSchema, file.path)
  if (raw.status === 'failure') return raw
  return Result.success(
    raw.data.data.flatMap((result) => {
      const [title = '', ...otherTitles] = [
        result.activity_label?.fr ?? []
      ].flat()
      const subject = otherTitles.length === 0 ? title.trim() : ''
      if (result.had_activity_type !== VOTE_RESULT_TYPE || subject === '') {
        return []
      }
      return [
        {
          documentIds: (result.based_on_a_realization_of ?? []).map(
            lastSegmentOf
          ),
          id: result.id,
          subject
        }
      ]
    })
  )
}

/**
 * A document as a vote's label cites it: `A7-0263/2010`, `B9-0174/2019`,
 * `RC-B9-0187/2019`. A joint motion (`RC-`) bears the number of the first
 * motion it replaces, which is the one the vote results list.
 */
const DOCUMENT_REFERENCE = /\b(?:RC-)?([A-Z])(\d{1,2})-(\d{4})\/(\d{4})\b/g

/** The documents a vote's label cites, written as the vote results do. */
export const documentIdsOf = (title: string): string[] =>
  [...title.matchAll(DOCUMENT_REFERENCE)].map(
    ([, series, term, number, year]) => `${series}-${term}-${year}-${number}`
  )

/**
 * The French title of the text a vote is about: the vote result the file
 * ties it to, otherwise the one that lists a document its label cites.
 * `null` when none or several texts answer, so that a vote is never given
 * another text's title.
 */
export const subjectOf = (
  vote: Pick<RollCallVote, 'title' | 'voteResultIds'>,
  voteResults: readonly VoteResult[]
): string | null => {
  const tied = voteResults.filter((result) =>
    vote.voteResultIds.includes(result.id)
  )
  const documentIds = documentIdsOf(vote.title)
  const candidates =
    tied.length > 0
      ? tied
      : voteResults.filter((result) =>
          result.documentIds.some((id) => documentIds.includes(id))
        )
  const [subject, ...otherSubjects] = new Set(
    candidates.map((result) => result.subject)
  )
  return subject !== undefined && otherSubjects.length === 0 ? subject : null
}
