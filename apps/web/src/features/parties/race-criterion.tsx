import type React from 'react'

import { dateOfDay } from '@/infrastructure/dates'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { PRESIDENTIAL_RACE } from './presidential-race'

/** Who chose the candidates of the race, on what criterion and when, as sentences of a paragraph (principle 7). */
export const RaceCriterion: React.FC = () => {
  const translate = useTranslate()
  const { polls, thresholdPercent, updatedOn } = PRESIDENTIAL_RACE

  return (
    <RichText
      parts={translate.rich('party.criterion', {
        count: polls.count,
        days: polls.windowDays,
        from: dateOfDay(polls.from),
        polls: (children) => (
          <TextLink href={polls.sourceUrl} key='polls' target='_blank'>
            {children}
          </TextLink>
        ),
        strong: (children) => <strong key='strong'>{children}</strong>,
        threshold: thresholdPercent,
        to: dateOfDay(polls.to),
        updatedOn: dateOfDay(updatedOn)
      })}
    />
  )
}
