/** A sitting this recent is read again every night: its corrections are still coming in. */
export const RECENT_SITTING_DAYS = 42

/**
 * How often an older sitting of the running term is read again: the
 * Parliament publishes past sittings anew, months later, without saying so.
 */
export const OLDER_SITTING_READ_EVERY_DAYS = 28

/**
 * Whether tonight's run asks the Parliament for a sitting's files. The rule
 * keeps no state: an older sitting comes due on the days its age is a
 * multiple of four weeks, so the whole term is read again over a month, a
 * few sittings a night.
 */
export const isSittingDueForReading = ({
  daysSinceSitting,
  isCached
}: {
  daysSinceSitting: number
  isCached: boolean
}): boolean =>
  daysSinceSitting >= 0 &&
  (!isCached ||
    daysSinceSitting <= RECENT_SITTING_DAYS ||
    daysSinceSitting % OLDER_SITTING_READ_EVERY_DAYS === 0)
