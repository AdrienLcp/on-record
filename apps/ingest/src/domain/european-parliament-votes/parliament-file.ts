/** A file the European Parliament publishes, as the download cache holds it. */
export type ParliamentFile = {
  /** Its address, for error messages. */
  path: string
  /** Empty when the Parliament has nothing at that address: a sitting day without a vote. */
  text: string
}
