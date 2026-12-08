import {
  AriaRouterProvider,
  NavigationStage,
  useSlowNavigation
} from '@adrienlcp/react-router'
import type React from 'react'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import {
  type Location,
  Outlet,
  ScrollRestoration,
  useLocation,
  useRouteLoaderData
} from 'react-router'

import { fetchDatasetsMeta } from '@/features/sources/sources-api'
import {
  pageSkeletonOf,
  RouteFallback
} from '@/infrastructure/router/page-skeletons'
import { AppShell } from '@/presentation/app-shell'
import { focusMain } from '@/presentation/components/main'
import { useCanonicalLink } from '@/presentation/head/canonical-link'
import { SiteFooter } from '@/presentation/site-footer'
import { SiteHeader } from '@/presentation/site-header'

export const ROOT_ROUTE_ID = 'root'

/** What every page's frame shows, whichever page is inside it. */
export const rootLoader = ({ signal }: { signal: AbortSignal }) => ({
  meta: fetchDatasetsMeta(signal)
})

/**
 * A client-side navigation leaves focus on the link that started it, in a
 * header that did not change: the new page is announced by nothing. Focus
 * moves to the new page instead; a full load starts at the top on its own.
 * A filter written into the query string keeps the same path, and focus.
 */
const useFocusMainOnNavigation = (): void => {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) {
      return
    }

    previousPathname.current = pathname
    focusMain({ preventScroll: true })
  }, [pathname])
}

/**
 * Whether the page on screen came through its skeleton, or is the first one
 * (it took over from the cold load's skeleton, or was prerendered with
 * nothing left to wait for): either way its own skeletons stand at once
 * rather than waiting a beat again.
 */
const useSkeletonShown = (): boolean => {
  const location = useLocation()
  const slow = useSlowNavigation()
  const [shownFor, setShownFor] = useState(location.key)
  const comingFromSkeleton =
    slow !== null && slow.pathname !== location.pathname ? slow.key : null

  if (comingFromSkeleton !== null && shownFor !== comingFromSkeleton) {
    setShownFor(comingFromSkeleton)
  }

  return comingFromSkeleton !== null || shownFor === location.key
}

/**
 * Every page opened by a full load shares the location key `default`, so the
 * router would restore the scroll of whichever page was loaded last in this
 * tab onto a shared link. Such a page is remembered by its address instead.
 */
const scrollKeyOf = (location: Location): string =>
  location.key === 'default' ? location.pathname : location.key

/**
 * Also the root's `HydrateFallback`, so the header a cold load draws while its
 * first page downloads is the one the page lands under: a fallback of its own
 * would be another tree, mounted again as the page lands, and the whole frame
 * would fade with it. Until the root's data is in, the page's skeleton stands
 * in its place, after a beat, and the footer waits to fade in with the page.
 */
export const RootRoute: React.FC = () => {
  useFocusMainOnNavigation()
  useCanonicalLink()
  const data = useRouteLoaderData<typeof rootLoader>(ROOT_ROUTE_ID)
  const skeletonShown = useSkeletonShown()

  return (
    <AriaRouterProvider>
      <AppShell
        footer={
          data !== undefined && (
            <ViewTransition default='none' enter='fade-reveal'>
              <SiteFooter meta={data.meta} />
            </ViewTransition>
          )
        }
        header={<SiteHeader />}
      >
        <div
          className={
            data !== undefined && skeletonShown
              ? 'page-outlet skeleton-shown'
              : 'page-outlet'
          }
        >
          {data === undefined ? (
            <RouteFallback />
          ) : (
            <NavigationStage skeletonOf={pageSkeletonOf}>
              <Outlet />
            </NavigationStage>
          )}
        </div>
      </AppShell>
      <ScrollRestoration getKey={scrollKeyOf} />
    </AriaRouterProvider>
  )
}
