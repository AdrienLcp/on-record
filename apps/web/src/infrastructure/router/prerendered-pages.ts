import type { ScrutinKind } from '@on-record/protocol/votes/scrutin-kind'

import { fetchDirectory } from '@/features/deputies/directory-api'
import { PRESIDENTIAL_RACE } from '@/features/parties/presidential-race'
import { fetchScrutinIndex } from '@/features/scrutins/scrutins-api'
import { fetchSenateScrutinIndex } from '@/features/senate-scrutins/senate-scrutins-api'
import { fetchSenateDirectory } from '@/features/senators/senators-api'
import { pageModuleFor } from '@/infrastructure/router/routes'
import {
  candidateHead,
  deputyHead,
  FIXED_PAGE_HEADS,
  type FixedPage,
  groupHead,
  type PageHead,
  scrutinHead,
  senateScrutinHead,
  senatorHead
} from '@/presentation/head/page-heads'

import {
  candidatePathFor,
  deputyPathFor,
  groupPathFor,
  paths,
  scrutinPathFor,
  senateScrutinPathFor,
  senatorPathFor
} from './navigation'

/** One document the build writes. */
export type PrerenderedPage = {
  head: PageHead
  /** How Vite's build manifest keys the chunk this page renders. */
  module: string
  /** Where the document is served, from the site root: `/deputes/PA1234`. */
  path: string
}

const FIXED_PAGE_PATHS = {
  candidates: paths.candidates,
  compare: paths.compare,
  deputies: paths.deputies,
  findMyDeputy: paths.findMyDeputy,
  groups: paths.groups,
  legal: paths.legal,
  method: paths.method,
  scrutins: paths.scrutins,
  senateScrutins: paths.senateScrutins,
  senators: paths.senators,
  voteMatch: paths.voteMatch
} satisfies Record<FixedPage, string>

const isFixedPage = (page: string): page is FixedPage =>
  page in FIXED_PAGE_PATHS

/**
 * Searched for and shared: the rest of the 8,000 scrutins, mostly amendments,
 * stay client-rendered through the SPA fallback, which keeps the deployment
 * far from the host's file limit.
 */
const PRERENDERED_SCRUTIN_KINDS: ReadonlySet<ScrutinKind> = new Set([
  'censure',
  'solemn'
])

/**
 * Read off the datasets, so a deputy who takes a seat or a new solemn vote
 * gets its own document on the next nightly build.
 */
export const listPrerenderedPages = async (
  signal: AbortSignal
): Promise<PrerenderedPage[]> => {
  const [directory, scrutins, senate, senateScrutins] = await Promise.all([
    fetchDirectory(signal),
    fetchScrutinIndex(signal),
    fetchSenateDirectory(signal),
    fetchSenateScrutinIndex(signal)
  ])

  if (directory.status === 'failure') {
    throw new Error(`The deputies could not be read: ${directory.error}`)
  }

  if (scrutins.status === 'failure') {
    throw new Error(`The scrutin index could not be read: ${scrutins.error}`)
  }

  if (senate.status === 'failure') {
    throw new Error(`The senators could not be read: ${senate.error}`)
  }

  if (senateScrutins.status === 'failure') {
    throw new Error(
      `The Senate scrutin index could not be read: ${senateScrutins.error}`
    )
  }

  const { deputies, groups } = directory.data

  return [
    ...Object.keys(FIXED_PAGE_PATHS)
      .filter(isFixedPage)
      .map(
        (page): PrerenderedPage => ({
          head: FIXED_PAGE_HEADS[page],
          module: pageModuleFor(FIXED_PAGE_PATHS[page]),
          path: FIXED_PAGE_PATHS[page]
        })
      ),
    ...PRESIDENTIAL_RACE.candidates.map((candidate): PrerenderedPage => {
      const path = candidatePathFor(candidate.slug)

      return {
        head: candidateHead({ candidate, path }),
        module: pageModuleFor(paths.candidate),
        path
      }
    }),
    ...deputies.map((deputy): PrerenderedPage => {
      const path = deputyPathFor(deputy.id)

      return {
        head: deputyHead({ deputy, groups, path }),
        module: pageModuleFor(paths.deputy),
        path
      }
    }),
    ...groups.map(
      (group): PrerenderedPage => ({
        head: groupHead(group),
        module: pageModuleFor(paths.group),
        path: groupPathFor(group.id)
      })
    ),
    ...scrutins.data
      .filter(({ kind }) => PRERENDERED_SCRUTIN_KINDS.has(kind))
      .map(
        (scrutin): PrerenderedPage => ({
          head: scrutinHead(scrutin),
          module: pageModuleFor(paths.scrutin),
          path: scrutinPathFor(scrutin.number)
        })
      ),
    ...senate.data.senators.map((senator): PrerenderedPage => {
      const path = senatorPathFor(senator.id)

      return {
        head: senatorHead({ groups: senate.data.groups, path, senator }),
        module: pageModuleFor(paths.senator),
        path
      }
    }),
    ...senateScrutins.data.scrutins
      .filter(({ kind }) => PRERENDERED_SCRUTIN_KINDS.has(kind))
      .map(
        (scrutin): PrerenderedPage => ({
          head: senateScrutinHead(scrutin),
          module: pageModuleFor(paths.senateScrutin),
          path: senateScrutinPathFor(scrutin.id)
        })
      )
  ]
}
