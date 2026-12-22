export const now = (): Temporal.Instant =>
  Temporal.Instant.fromEpochMilliseconds(Date.now())

/** The calendar day of `now()` in UTC, the zone the nightly run works in. */
export const today = (): Temporal.PlainDate =>
  now().toZonedDateTimeISO('UTC').toPlainDate()
