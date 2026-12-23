import { parseJsonText } from '@/domain/raw-parsing.ts'

const byKey = (
  [left]: [string, unknown],
  [right]: [string, unknown]
): number => (left < right ? -1 : 1)

const isEmptyList = (value: unknown): boolean =>
  Array.isArray(value) && value.length === 0

/**
 * A linked-data value in one form, however the API wrote it: keys in order,
 * a list as a set, a set of one as its only item, an empty set as no key.
 */
const inOneForm = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    if (value.length === 1) return inOneForm(value[0])
    return value.map((item) => JSON.stringify(inOneForm(item))).toSorted()
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => !isEmptyList(item))
        .toSorted(byKey)
        .map(([key, item]) => [key, inOneForm(item)])
    )
  }
  return value
}

/**
 * Whether two answers of the Open Data API say the same thing. The API
 * writes one answer several ways from one request to the next, though
 * nothing was published: a list in another order (the decisions of a vote
 * result, the members present at a sitting), a list of one as the value
 * alone (a member's address), an empty list or no key (a membership's
 * contact points). Their bytes would differ every night.
 */
export const isSameLinkedData = (left: string, right: string): boolean => {
  if (left === right) return true
  const leftJson = parseJsonText(left, 'left')
  const rightJson = parseJsonText(right, 'right')
  return (
    leftJson.status === 'success' &&
    rightJson.status === 'success' &&
    JSON.stringify(inOneForm(leftJson.data)) ===
      JSON.stringify(inOneForm(rightJson.data))
  )
}
