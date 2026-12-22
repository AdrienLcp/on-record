import { Result } from '@adrienlcp/result'
import { z } from 'zod'

import type {
  EuropeanParliamentMemberId,
  RollCallPosition
} from '@on-record/protocol/european-parliament/member-record.ts'
import { withoutAccents } from '@on-record/protocol/without-accents.ts'

import type {
  MemberLine,
  RollCallVote
} from '@/domain/european-parliament-votes/roll-call-vote.ts'
import { withoutVoteTime } from '@/domain/european-parliament-votes/vote-title.ts'
import { htmlToText } from '@/domain/html-to-text.ts'
import type { IngestError } from '@/domain/ingest-errors.ts'
import { checkRaw } from '@/domain/raw-parsing.ts'

/** A listed member as the roll-call files of the 7th and 8th terms know them. */
export type RollCallFileMember = {
  /** Checked against the name each file prints beside the number. */
  familyName: string
  id: EuropeanParliamentMemberId
  rollCallFileId: string
}

/** `<Member.Name MepId="5332">Le Pen Marine</Member.Name>`, attributes kept. */
const rawMemberSchema = z.object({
  '@_MepId': z.string().optional(),
  '#text': z.string().optional()
})

/** Members are `PoliticalGroup.Member.Name` until 2017, `Member.Name` after. */
const rawGroupSchema = z.object({
  'Member.Name': z.array(rawMemberSchema).optional(),
  'PoliticalGroup.Member.Name': z.array(rawMemberSchema).optional()
})

const rawSideSchema = z.object({
  'Result.PoliticalGroup.List': z.array(rawGroupSchema).optional()
})

/** A secret ballot has `Result.Secret` in place of the three sides: it gives no position. */
const rawVoteSchema = z.object({
  /** `1.`, in the files written from June 2017 on. */
  '@_Number': z.string().optional(),
  'Result.Abstention': rawSideSchema.optional(),
  'Result.Against': rawSideSchema.optional(),
  'Result.For': rawSideSchema.optional()
})

const rawRollCallFileSchema = z.object({
  'PV.RollCallVoteResults': z.object({
    '@_Sitting.Date': z.iso.date(),
    'RollCallVote.Result': z.array(rawVoteSchema).optional()
  })
})

type RawVote = z.infer<typeof rawVoteSchema>

/** The elements of a roll-call file the XML reader must always give as lists. */
export const isRollCallFileList = (elementPath: string): boolean =>
  elementPath.endsWith('RollCallVote.Result') ||
  elementPath.endsWith('Result.PoliticalGroup.List') ||
  elementPath.endsWith('Member.Name')

/**
 * Each vote's label as the file writes it, in the file's order. A label
 * mixes text with a link to the document (`Rapport X <a>A7-0263/2010</a> -
 * Résolution`): the XML reader keeps both without their order, and its
 * option for raw elements does not match a tag name that holds dots.
 */
const RAW_DESCRIPTION =
  /<RollCallVote\.Description\.Text>([\s\S]*?)<\/RollCallVote\.Description\.Text>/g

const titlesOf = (text: string): string[] =>
  [...text.matchAll(RAW_DESCRIPTION)].map(([, description = '']) =>
    withoutVoteTime(htmlToText(description))
  )

const invalidFile = (path: string, issues: string) =>
  Result.failure({
    code: 'invalid_raw_file',
    issues,
    path
  } satisfies IngestError)

const comparableName = (name: string): string =>
  withoutAccents(name).toLowerCase()

/**
 * The listed members' lines on one vote. A listed number printed beside
 * another family name fails: the number is internal to these files, and a
 * wrong one would give a candidate somebody else's votes.
 */
const toMemberLines = ({
  members,
  path,
  vote
}: {
  members: readonly RollCallFileMember[]
  path: string
  vote: RawVote
}): Result<MemberLine[], IngestError> => {
  const sides: [RollCallPosition, RawVote['Result.For']][] = [
    ['for', vote['Result.For']],
    ['against', vote['Result.Against']],
    ['abstention', vote['Result.Abstention']]
  ]
  const lines: MemberLine[] = []
  for (const [position, side] of sides) {
    const voters = (side?.['Result.PoliticalGroup.List'] ?? []).flatMap(
      (group) => [
        ...(group['Member.Name'] ?? []),
        ...(group['PoliticalGroup.Member.Name'] ?? [])
      ]
    )
    for (const voter of voters) {
      const member = members.find(
        ({ rollCallFileId }) => rollCallFileId === voter['@_MepId']
      )
      if (member === undefined) continue
      const printedName = voter['#text'] ?? ''
      const isNamedAsListed = comparableName(printedName).startsWith(
        comparableName(member.familyName)
      )
      if (
        !isNamedAsListed ||
        lines.some((line) => line.memberId === member.id)
      ) {
        return invalidFile(
          path,
          `number ${member.rollCallFileId} is printed as "${printedName}", or twice on one vote: expected ${member.familyName} once`
        )
      }
      lines.push({ correction: null, memberId: member.id, position })
    }
  }
  return Result.success(lines)
}

/**
 * The two files the Parliament dates the day before the one they are of, by
 * the day of their address: the time printed on each of their votes is of
 * that day.
 */
const MISDATED_FILES: Readonly<Record<string, string>> = {
  '2018-01-18': '2018-01-17',
  '2018-05-03': '2018-05-02'
}

/**
 * The roll-call votes of one sitting day of the 7th or 8th term, each
 * holding the lines of the listed members. `document` is the file read as
 * XML with its attributes kept, `text` the same file as written.
 */
export const readRollCallFile = ({
  day,
  document,
  members,
  path,
  text
}: {
  day: string
  document: unknown
  members: readonly RollCallFileMember[]
  path: string
  text: string
}): Result<RollCallVote[], IngestError> => {
  const raw = checkRaw(document, rawRollCallFileSchema, path)
  if (raw.status === 'failure') return raw
  const root = raw.data['PV.RollCallVoteResults']
  const rawVotes = root['RollCallVote.Result'] ?? []
  const titles = titlesOf(text)
  const printedDay = MISDATED_FILES[day] ?? day
  if (
    root['@_Sitting.Date'] !== printedDay ||
    titles.length !== rawVotes.length
  ) {
    return invalidFile(
      path,
      `expected a file dated ${printedDay} and a label per vote: found ${root['@_Sitting.Date']}, ${rawVotes.length} votes, ${titles.length} labels`
    )
  }

  const votes: RollCallVote[] = []
  for (const [index, vote] of rawVotes.entries()) {
    const number = index + 1
    const title = titles[index] ?? ''
    const printedNumber = vote['@_Number']
    const isRankedAsPrinted =
      printedNumber === undefined ||
      Number.parseInt(printedNumber, 10) === number
    if (!isRankedAsPrinted || title === '') {
      return invalidFile(
        path,
        `vote ${number} of ${day} has no label, or is numbered ${printedNumber} in the file`
      )
    }
    const lines = toMemberLines({ members, path, vote })
    if (lines.status === 'failure') return lines
    votes.push({
      date: day,
      lines: lines.data,
      number,
      title,
      titleLanguage: 'fr',
      voteResultIds: []
    })
  }
  return Result.success(votes)
}
