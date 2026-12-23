import type React from 'react'
import { ViewTransition } from 'react'
import { type Location, matchPath, useLocation } from 'react-router'

import { CandidatePageSkeleton } from '@/features/candidate-pages/candidate-page-skeleton'
import { CandidatesPageSkeleton } from '@/features/candidate-pages/candidates-page-skeleton'
import { ComparePageSkeleton } from '@/features/compare-page/compare-page-skeleton'
import { DeputiesPageSkeleton } from '@/features/deputy-pages/deputies-page-skeleton'
import { DeputyPageSkeleton } from '@/features/deputy-pages/deputy-page-skeleton'
import { FindMyDeputyPageSkeleton } from '@/features/find-my-deputy/find-my-deputy-page-skeleton'
import { GroupPageSkeleton } from '@/features/group-pages/group-page-skeleton'
import { GroupsPageSkeleton } from '@/features/group-pages/groups-page-skeleton'
import { LegalPageSkeleton } from '@/features/legal-page/legal-page-skeleton'
import { MethodPageSkeleton } from '@/features/method-page/method-page-skeleton'
import { ScrutinPageSkeleton } from '@/features/scrutin-pages/scrutin-page-skeleton'
import { ScrutinsPageSkeleton } from '@/features/scrutin-pages/scrutins-page-skeleton'
import { SenateScrutinPageSkeleton } from '@/features/senate-scrutin-pages/senate-scrutin-page-skeleton'
import { SenateScrutinsPageSkeleton } from '@/features/senate-scrutin-pages/senate-scrutins-page-skeleton'
import { SenatorPageSkeleton } from '@/features/senator-pages/senator-page-skeleton'
import { SenatorsPageSkeleton } from '@/features/senator-pages/senators-page-skeleton'
import { VoteMatchPageSkeleton } from '@/features/vote-match-page/vote-match-page-skeleton'
import { paths, type RoutedPath } from '@/infrastructure/router/navigation'
import {
  PendingTitleContext,
  travellingTitleOf
} from '@/infrastructure/router/travelling-title'

/** What a page's skeleton may read before its page: the query its address carries. */
export type PageSkeletonProps = {
  /** The query string of the address being opened, never the one being left. */
  search: URLSearchParams
}

/**
 * What each page looks like before its chunk arrives. Imported statically,
 * unlike the pages: a skeleton must be on hand while the page downloads, so
 * each one imports presentation and its page's stylesheet, never data.
 */
const skeletonOf = {
  [paths.candidate]: CandidatePageSkeleton,
  [paths.candidates]: CandidatesPageSkeleton,
  [paths.compare]: ComparePageSkeleton,
  [paths.deputies]: DeputiesPageSkeleton,
  [paths.deputy]: DeputyPageSkeleton,
  [paths.findMyDeputy]: FindMyDeputyPageSkeleton,
  [paths.group]: GroupPageSkeleton,
  [paths.groups]: GroupsPageSkeleton,
  [paths.legal]: LegalPageSkeleton,
  [paths.method]: MethodPageSkeleton,
  [paths.scrutin]: ScrutinPageSkeleton,
  [paths.scrutins]: ScrutinsPageSkeleton,
  [paths.senateScrutin]: SenateScrutinPageSkeleton,
  [paths.senateScrutins]: SenateScrutinsPageSkeleton,
  [paths.senator]: SenatorPageSkeleton,
  [paths.senators]: SenatorsPageSkeleton,
  [paths.voteMatch]: VoteMatchPageSkeleton
} satisfies Record<RoutedPath, React.FC<PageSkeletonProps>>

const routedPathOf = (pathname: string): RoutedPath | undefined =>
  Object.values(paths).find((path) => matchPath(path, pathname) !== null)

/** The skeleton of the page at `location`; `null` for an address with no page. */
export const pageSkeletonOf = ({
  pathname,
  search,
  state
}: Pick<Location, 'pathname' | 'search' | 'state'>): React.ReactNode => {
  const path = routedPathOf(pathname)

  if (path === undefined) {
    return null
  }

  const Skeleton = skeletonOf[path]

  return (
    <PendingTitleContext value={travellingTitleOf(state)}>
      <Skeleton search={new URLSearchParams(search)} />
    </PendingTitleContext>
  )
}

/**
 * The first page's skeleton while its chunk downloads on a cold load, in the
 * page's place under a header already there: the root route renders it, so
 * the frame around it is the one the page lands in. It fades out as the page
 * fades in, which a view transition only does at the top of what is removed.
 */
export const RouteFallback: React.FC = () => (
  <ViewTransition default='none' exit='fade-leave'>
    {pageSkeletonOf(useLocation())}
  </ViewTransition>
)
