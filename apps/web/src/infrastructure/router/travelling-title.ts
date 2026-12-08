import { createContext, use } from 'react'
import { type NavigateOptions, useLocation } from 'react-router'

declare module 'react-aria-components' {
  interface RouterConfig {
    routerOptions: NavigateOptions
  }
}

/** A record's title as the link opening it knows it: the name it travels under, and its words. */
export type TravellingTitle = {
  /** The record's kind and id, one spelling for both ends: `deputy-PA1234`. */
  key: string
  text: string
}

/** What a link opening a record hands the page it opens, so the page's skeleton draws the title before the record has loaded. */
export const travellingTo = (title: TravellingTitle): NavigateOptions => ({
  state: { travelling: title }
})

const isTravellingTitle = (value: unknown): value is TravellingTitle =>
  typeof value === 'object' &&
  value !== null &&
  'key' in value &&
  typeof value.key === 'string' &&
  'text' in value &&
  typeof value.text === 'string'

/** The title a navigation carries, read off its history entry. */
export const travellingTitleOf = (state: unknown): TravellingTitle | null =>
  typeof state === 'object' &&
  state !== null &&
  'travelling' in state &&
  isTravellingTitle(state.travelling)
    ? state.travelling
    : null

/** The navigation still loading, while its page's skeleton stands in the stage: the address on screen is still the one being left. */
export const PendingTitleContext = createContext<TravellingTitle | null>(null)

/** The title the page being opened was handed by the link that opened it, if any. */
export const useArrivingTitle = (): TravellingTitle | null => {
  const pending = use(PendingTitleContext)
  const { state } = useLocation()

  return pending ?? travellingTitleOf(state)
}
