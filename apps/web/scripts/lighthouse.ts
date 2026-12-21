import { type ChildProcess, spawn, spawnSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { join } from 'node:path'

import lighthouse, { type Config, type Flags } from 'lighthouse'
import desktopConfig from 'lighthouse/core/config/desktop-config.js'
import { chromium } from 'playwright'

import { exitOnHelp } from '../../../scripts/operations/shell.ts'

exitOnHelp(`pnpm lighthouse — audits one page of every kind the sitemap lists, on a phone
and a desktop, light and dark, and fails unless each scores 100 in
accessibility, best practices and SEO. Run it after pnpm build, to reproduce a
failed Lighthouse step.

Usage: pnpm lighthouse [--quick] [<path>...] [-h, --help]

  --quick                    one screen (desktop) in daylight only
  <path>                     audit these sitemap paths instead of one per kind
  LIGHTHOUSE_BASE_URL        audit that deployment instead of the built dist
  LIGHTHOUSE_DEBUGGING_PORT  pin the browser's debugging port

Needs pnpm build first (dist is served by wrangler pages dev) and Chromium for
Playwright. Writes its reports to apps/web/lighthouse-reports/.
Exits 0 when every page scores 100, 1 otherwise.`)

/**
 * One page of every kind the sitemap lists scores 100 in accessibility, best
 * practices and SEO, or the run fails. Performance is not audited at all: a
 * simulated phone on slow 4G swings between two runs of one build, down to the
 * layout shift of a web font landing a few milliseconds after the first paint.
 *
 * Lighthouse drives a Chromium launched here, through its debugging port:
 * `chrome-launcher` would make a profile it fails to delete on Windows. The
 * night pass is a flag on that browser, because Lighthouse opens its own tab
 * and no page-level emulation reaches it.
 *
 * `LIGHTHOUSE_BASE_URL` audits a deployment; otherwise the built `dist` is
 * served by Pages' own runtime, which applies `_headers` and `_redirects`.
 * `LIGHTHOUSE_DEBUGGING_PORT` pins the browser's debugging port; otherwise the
 * system hands out a free one, so two projects' runs never meet on it.
 */

const ROOT = join(import.meta.dirname, '..')
const REPORT_DIR = join(ROOT, 'lighthouse-reports')
const PAGES_RUNTIME_PORT = 8796

const SCORED_CATEGORIES = ['accessibility', 'best-practices', 'seo']

/** The quick pass: one screen, one theme. The full matrix stays in CI. */
const QUICK_FLAG = '--quick'

const MIN_SCORE = 100

type FormFactor = 'desktop' | 'mobile'
type Scheme = 'dark' | 'light'

const BLINK_PREFERRED_COLOR_SCHEME: Record<Scheme, number> = {
  dark: 0,
  light: 1
}

type Measure = {
  report: string
  scores: Record<string, number>
}

const configFor: Record<FormFactor, Config | undefined> = {
  desktop: desktopConfig,
  mobile: undefined
}

/** A port nothing listens on, as the system hands it out. */
const freePort = (): Promise<number> =>
  new Promise((resolvePort, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() =>
        typeof address === 'object' && address !== null
          ? resolvePort(address.port)
          : reject(new Error('The system handed out no port'))
      )
    })
  })

const DEBUGGING_PORT =
  Number(process.env.LIGHTHOUSE_DEBUGGING_PORT) || (await freePort())

const startLocalServer = async (): Promise<{
  origin: string
  server: ChildProcess
}> => {
  const origin = `http://127.0.0.1:${PAGES_RUNTIME_PORT}`
  const isPortTaken = await fetch(origin).then(
    () => true,
    () => false
  )

  if (isPortTaken) {
    throw new Error(
      `${origin} already answers: another server holds the port, and its pages would be audited instead of dist`
    )
  }

  const server = spawn(
    `npx -y wrangler@4 pages dev dist --ip 127.0.0.1 --port ${PAGES_RUNTIME_PORT}`,
    {
      cwd: ROOT,
      detached: process.platform !== 'win32',
      shell: true,
      stdio: 'ignore'
    }
  )

  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      await fetch(origin)
      return { origin, server }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }

  throw new Error(`Pages runtime never answered on ${origin}`)
}

const stopServerProcessTree = (server: ChildProcess): void => {
  if (server.pid === undefined) {
    return
  }

  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'])
  } else {
    process.kill(-server.pid)
  }
}

/**
 * `/deputes/PA1008` and `/deputes/PA1327` are one page with other data: the
 * kind is the first segment and the depth.
 */
const pageKindOf = (path: string): string => {
  const segments = path.split('/').filter(Boolean)
  return `${segments[0] ?? ''}:${segments.length}`
}

/** The first page of every kind, out of more than a thousand. */
const onePathPerKind = (paths: string[]): string[] =>
  [...Map.groupBy(paths, pageKindOf).values()].flatMap((kind) =>
    kind.slice(0, 1)
  )

const pathsFrom = async (origin: string): Promise<string[]> => {
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text()
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]

  return locations.map(([, location]) => new URL(location ?? '').pathname)
}

/** Throws on a run that measured nothing: a page that never painted is no score of 0. */
const measure = async (
  url: string,
  formFactor: FormFactor,
  categories: string[]
): Promise<Measure> => {
  const flags: Flags = {
    logLevel: 'error',
    onlyCategories: categories,
    output: 'html',
    port: DEBUGGING_PORT
  }
  const result = await lighthouse(url, flags, configFor[formFactor])

  if (result === undefined) {
    throw new Error(`Lighthouse returned nothing for ${url} (${formFactor})`)
  }

  const { runtimeError } = result.lhr

  if (runtimeError !== undefined) {
    throw new Error(
      `${url} (${formFactor}): ${runtimeError.code} ${runtimeError.message}`
    )
  }

  const scores = Object.fromEntries(
    SCORED_CATEGORIES.filter((id) => categories.includes(id)).map((id) => {
      const score = result.lhr.categories[id]?.score

      if (typeof score !== 'number') {
        throw new Error(
          `${url} (${formFactor}): Lighthouse could not score ${id}`
        )
      }

      return [id, Math.round(score * 100)]
    })
  )

  return { report: String(result.report), scores }
}

const failuresOf = ({ scores }: Measure): string[] =>
  Object.entries(scores)
    .filter(([, score]) => score < MIN_SCORE)
    .map(([id, score]) => `${id} ${score}`)

const reportNameFor = (path: string, formFactor: FormFactor, scheme: Scheme) =>
  `${path.slice(1).replaceAll('/', '-') || 'root'}.${formFactor}.${scheme}.html`

const baseUrl = process.env.LIGHTHOUSE_BASE_URL
const local = baseUrl === undefined ? await startLocalServer() : undefined
const origin = baseUrl ?? local?.origin ?? ''
const failures: string[] = []
const quick = process.argv.includes(QUICK_FLAG)
const schemes: Scheme[] = quick ? ['light'] : ['light', 'dark']

/**
 * `_headers` serves every `pages.dev` host as `noindex`, so that only the
 * production domain is crawled: SEO would rightly fail them.
 */
const isNoindexPagesHost = new URL(origin).hostname.endsWith('.pages.dev')

/**
 * The night theme changes colours, not weight or layout: it answers for its
 * contrasts only, on a phone.
 */
const formFactorsFor = (scheme: Scheme): FormFactor[] => {
  if (quick) {
    return ['desktop']
  }
  return scheme === 'dark' ? ['mobile'] : ['mobile', 'desktop']
}
const categoriesFor = (scheme: Scheme): string[] => {
  if (scheme === 'dark') {
    return ['accessibility']
  }
  return SCORED_CATEGORIES.filter((id) => !isNoindexPagesHost || id !== 'seo')
}

try {
  const pathsNamedOnTheCommandLine = process.argv
    .slice(2)
    .filter((arg) => arg !== QUICK_FLAG)
  const sitemapPaths = await pathsFrom(origin)
  const paths =
    pathsNamedOnTheCommandLine.length === 0
      ? onePathPerKind(sitemapPaths)
      : sitemapPaths.filter((path) => pathsNamedOnTheCommandLine.includes(path))

  if (paths.length === 0) {
    throw new Error(
      `No page to audit: ${pathsNamedOnTheCommandLine.join(', ') || 'the sitemap is empty'}`
    )
  }
  await mkdir(REPORT_DIR, { recursive: true })

  for (const scheme of schemes) {
    const browser = await chromium.launch({
      args: [
        '--mute-audio',
        `--remote-debugging-port=${DEBUGGING_PORT}`,
        `--blink-settings=preferredColorScheme=${BLINK_PREFERRED_COLOR_SCHEME[scheme]}`
      ]
    })

    try {
      for (const formFactor of formFactorsFor(scheme)) {
        for (const path of paths) {
          const label = `${path} ${formFactor} ${scheme}`
          const reading = await measure(
            `${origin}${path}`,
            formFactor,
            categoriesFor(scheme)
          )
          const broken = failuresOf(reading)

          console.info(
            `${broken.length === 0 ? 'ok  ' : 'FAIL'} ${label.padEnd(44)} ${Object.keys(reading.scores).join(', ')}${broken.length === 0 ? '' : ` · ${broken.join(', ')}`}`
          )

          if (broken.length > 0) {
            failures.push(`${label}: ${broken.join(', ')}`)
          }
          await writeFile(
            join(REPORT_DIR, reportNameFor(path, formFactor, scheme)),
            reading.report
          )
        }
      }
    } finally {
      await browser.close()
    }
  }

  if (failures.length > 0) {
    console.error(
      `\n${failures.length} audit(s) under the bar, reports in apps/web/lighthouse-reports/:\n${failures.join('\n')}`
    )
    process.exitCode = 1
  } else {
    console.info(
      `\nEvery kind of page (${paths.length}) scores 100, ${quick ? 'on a desktop in daylight' : 'on both screens and in both themes'}.`
    )
  }
} catch (error) {
  console.error('\nThe Lighthouse gate could not measure:', error)
  process.exitCode = 1
} finally {
  if (local !== undefined) {
    stopServerProcessTree(local.server)
  }
}
