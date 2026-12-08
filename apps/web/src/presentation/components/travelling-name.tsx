import type React from 'react'
import { ViewTransition } from 'react'

import { useArrivingTitle } from '@/infrastructure/router/travelling-title'

/**
 * Names a record's name for a change of page alone: its line in a list and
 * its page's title carry the same name, so opening the record flies the one
 * into the other and going back folds it home (`travelling` in
 * `_page-motion.sass`). Nothing else that happens to it moves through here
 * (`default='none'`), and React names only the pairs a change of page holds.
 */
export const TravellingName: React.FC<{
  children: React.ReactNode
  /** The record's kind and id, one spelling for both ends: `deputy-PA1234`. */
  travelKey: string
}> = ({ children, travelKey }) => (
  <ViewTransition default='none' name={travelKey} share='travelling'>
    <span className='travelling-name'>{children}</span>
  </ViewTransition>
)

/**
 * A page's title while its record loads: the words the link that opened it
 * handed over, under the name they travel by, so the title lands at the
 * press and only the rest waits; `fallback` when the page was opened from its
 * address.
 */
export const ArrivingTitle: React.FC<{ fallback: React.ReactNode }> = ({
  fallback
}) => {
  const arriving = useArrivingTitle()

  return arriving === null ? (
    fallback
  ) : (
    <TravellingName travelKey={arriving.key}>{arriving.text}</TravellingName>
  )
}
