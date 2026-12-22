import { parseJsonText } from '@/domain/raw-parsing.ts'

const byKey = (
  [left]: [string, unknown],
  [right]: [string, unknown]
): number => (left < right ? -1 : 1)

/** A JSON value with its keys and its lists in one order, whichever it was written in. */
const inOneOrder = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => JSON.stringify(inOneOrder(item))).toSorted()
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .toSorted(byKey)
        .map(([key, item]) => [key, inOneOrder(item)])
    )
  }
  return value
}

/**
 * Whether two answers of the Open Data API say the same thing. The API
 * writes a list as a set, in an order that changes from one answer to the
 * next (the decisions of a vote result, the members present at a sitting):
 * their bytes differ every night though nothing was published.
 */
export const isSameLinkedData = (left: string, right: string): boolean => {
  if (left === right) return true
  const leftJson = parseJsonText(left, 'left')
  const rightJson = parseJsonText(right, 'right')
  return (
    leftJson.status === 'success' &&
    rightJson.status === 'success' &&
    JSON.stringify(inOneOrder(leftJson.data)) ===
      JSON.stringify(inOneOrder(rightJson.data))
  )
}
