import type React from 'react'
import { matchPath, useLocation } from 'react-router'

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
import { AppShell } from '@/presentation/app-shell'
import { SiteHeader } from '@/presentation/site-header'

/**
 * What each page looks like before its chunk arrives. Imported statically,
 * unlike the pages: a skeleton must be on hand while the page downloads, so
 * each one imports presentation and its page's stylesheet, never data.
 */
const skeletonOf = {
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
} satisfies Record<RoutedPath, React.FC>

const routedPathOf = (pathname: string): RoutedPath | undefined =>
  Object.values(paths).find((path) => matchPath(path, pathname) !== null)

/** The skeleton of the page at `pathname`; nothing for an address with no page. */
export const PageSkeleton: React.FC<{ pathname: string }> = ({ pathname }) => {
  const path = routedPathOf(pathname)

  if (path === undefined) {
    return null
  }

  const Skeleton = skeletonOf[path]

  return <Skeleton />
}

/**
 * The first page's skeleton under the site header, while its chunk downloads
 * on a cold load: the header the page arrives under is already in place.
 */
export const RouteFallback: React.FC = () => (
  <AppShell header={<SiteHeader />}>
    <PageSkeleton pathname={useLocation().pathname} />
  </AppShell>
)
