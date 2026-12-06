import { WAITING_STATUS_DELAY_MS } from '@adrienlcp/react'
import { AriaRouterProvider } from '@adrienlcp/react-router'
import type React from 'react'
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition
} from 'react'
import {
  type Location,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigation
} from 'react-router'

import { fetchDatasetsMeta } from '@/features/sources/sources-api'
import { useRouteData } from '@/infrastructure/router/navigation'
import { PageSkeleton } from '@/infrastructure/router/page-skeletons'
import { AppShell } from '@/presentation/app-shell'
import { focusMain } from '@/presentation/components/main'
import { useCanonicalLink } from '@/presentation/head/canonical-link'
import { SiteFooter } from '@/presentation/site-footer'
import { SiteHeader } from '@/presentation/site-header'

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
 * A press that leads to another page waits on that page's chunk: the link
 * shows the press is pending, and once the wait outlasts a beat the page to
 * come stands as its skeleton, cross-faded over the page being left. The link
 * is any on screen pointing there, marked on the DOM: it may be any of the
 * site's links, and none of them knows a navigation is pending.
 */
const usePendingPage = (): {
  /** The page whose skeleton stands in for the one being left. */
  pendingPathname: string | null
  /** The skeleton showed during this navigation: the page's own stand at once. */
  skeletonShown: boolean
} => {
  const location = useLocation()
  const navigation = useNavigation()
  // The first page took over from the cold load's skeleton, or was prerendered
  // with nothing left to wait for: either way its own skeletons stand at once.
  const [shownFor, setShownFor] = useState<string | null>(location.key)
  const target =
    navigation.location !== undefined &&
    navigation.location.pathname !== location.pathname
      ? navigation.location
      : null
  const targetKey = target?.key ?? null
  const targetHref =
    target === null ? null : `${target.pathname}${target.search}`
  const pendingPathname =
    target !== null && shownFor === target.key ? target.pathname : null

  useEffect(() => {
    if (targetKey === null || targetHref === null) {
      return
    }

    const links = document.querySelectorAll(
      `a[href="${CSS.escape(targetHref)}"]`
    )
    for (const link of links) {
      link.setAttribute('data-pending', '')
    }

    const timer = window.setTimeout(() => {
      startTransition(() => setShownFor(targetKey))
    }, WAITING_STATUS_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
      for (const link of links) {
        link.removeAttribute('data-pending')
      }
    }
  }, [targetKey, targetHref])

  // The skeleton is the top of the page to come, not the scroll of the one left.
  useLayoutEffect(() => {
    if (pendingPathname !== null) {
      window.scrollTo({ top: 0 })
    }
  }, [pendingPathname])

  return {
    pendingPathname,
    skeletonShown: pendingPathname !== null || shownFor === location.key
  }
}

/**
 * Every page opened by a full load shares the location key `default`, so the
 * router would restore the scroll of whichever page was loaded last in this
 * tab onto a shared link. Such a page is remembered by its address instead.
 */
const scrollKeyOf = (location: Location): string =>
  location.key === 'default' ? location.pathname : location.key

export const RootRoute: React.FC = () => {
  const { pathname } = useLocation()
  useFocusMainOnNavigation()
  useCanonicalLink()
  const { meta } = useRouteData<typeof rootLoader>()
  const { pendingPathname, skeletonShown } = usePendingPage()

  return (
    <AriaRouterProvider>
      <AppShell footer={<SiteFooter meta={meta} />} header={<SiteHeader />}>
        <div
          className={
            skeletonShown ? 'page-outlet skeleton-shown' : 'page-outlet'
          }
        >
          {pendingPathname === null ? (
            <ViewTransition
              default='none'
              enter='fade-reveal'
              exit='fade-leave'
              key={pathname}
            >
              <Outlet />
            </ViewTransition>
          ) : (
            <ViewTransition
              default='none'
              enter='fade-reveal'
              exit='fade-leave'
              key={`skeleton ${pendingPathname}`}
            >
              <PageSkeleton pathname={pendingPathname} />
            </ViewTransition>
          )}
        </div>
      </AppShell>
      <ScrollRestoration getKey={scrollKeyOf} />
    </AriaRouterProvider>
  )
}
