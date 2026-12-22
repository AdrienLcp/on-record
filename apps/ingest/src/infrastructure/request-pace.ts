import { setTimeout as wait } from 'node:timers/promises'

/** What `data.europarl.europa.eu/robots.txt` asks between two requests (`Crawl-delay: 2`). */
const EUROPEAN_PARLIAMENT_PACE_MS = 2000

/** Waits as long as the European Parliament asks between two requests to its servers. */
export const pauseBetweenParliamentRequests = (): Promise<void> =>
  wait(EUROPEAN_PARLIAMENT_PACE_MS)
