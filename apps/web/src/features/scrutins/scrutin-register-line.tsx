import type React from 'react'

import type { ScrutinKind } from '@on-record/protocol/votes/scrutin-kind'
import type { ScrutinOutcome } from '@on-record/protocol/votes/scrutin-outcome'
import type { VoteTotals } from '@on-record/protocol/votes/vote-totals'

import { relForTarget } from '@/helpers/links'
import { dateOfDay } from '@/infrastructure/dates'
import {
  type TravellingTitle,
  travellingTo
} from '@/infrastructure/router/travelling-title'
import { TravellingName } from '@/presentation/components/travelling-name'
import { Link } from '@/presentation/components/ui/link'
import { NewTabMark } from '@/presentation/components/ui/new-tab-mark'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { OutcomeStamp } from './outcome-stamp'
import { ScrutinSubject } from './scrutin-subject'
import type { ScrutinTitle } from './scrutin-title'
import { ScrutinTitleDetail } from './scrutin-title-detail'

import './scrutin-register-line.sass'

type ScrutinRegisterLineProps = {
  /** What the surrounding list knows, such as one member's vote. */
  children?: React.ReactNode
  date: string
  /** The scrutin's own page, here or on the publisher's site. */
  href: string
  kind: ScrutinKind
  /** How the line names the text, when it knows better than the official subject. */
  name?: React.ReactNode
  outcome: ScrutinOutcome
  /** How the chamber numbers it: « Scrutin n° 340 ». */
  reference: string
  title: ScrutinTitle
  /** Left out when the dataset does not carry them. */
  totals?: VoteTotals
  /**
   * The name handed to the scrutin's page, which flies into its title. Left
   * out when `href` leads to the publisher's site, opened in a new tab.
   */
  travelling?: TravellingTitle
}

/**
 * One scrutin of either chamber as a line of the register: its reference and
 * kind, its subject leading to the full record, what exactly was voted, and
 * the outcome with its totals.
 */
export const ScrutinRegisterLine: React.FC<ScrutinRegisterLineProps> = ({
  children,
  date,
  href,
  kind,
  name,
  outcome,
  reference,
  title,
  totals,
  travelling
}) => {
  const translate = useTranslate()
  const subject = name ?? <ScrutinSubject title={title} />

  return (
    <article className='scrutin-line'>
      <p className='scrutin-line-reference'>
        <span>{reference}</span>
        <span aria-hidden='true'>·</span>
        <time dateTime={date}>
          {translate('common.shortDay', { day: dateOfDay(date) })}
        </time>
        <span aria-hidden='true'>·</span>
        <span className={`scrutin-kind ${kind}`}>
          {translate(`scrutinKind.${kind}`)}
        </span>
      </p>
      <h3 className='scrutin-line-title'>
        {travelling === undefined ? (
          <Link
            className='scrutin-line-link'
            href={href}
            rel={relForTarget({ target: '_blank' })}
            target='_blank'
          >
            {subject}
            <NewTabMark />
          </Link>
        ) : (
          <Link
            className='scrutin-line-link'
            href={href}
            routerOptions={travellingTo(travelling)}
          >
            <TravellingName travelKey={travelling.key}>
              {subject}
            </TravellingName>
          </Link>
        )}
      </h3>
      <ScrutinTitleDetail title={title} />
      <div className='scrutin-line-result'>
        <OutcomeStamp outcome={outcome} />
        {totals !== undefined && (
          <span className='scrutin-line-totals'>
            {kind === 'censure'
              ? translate('scrutin.totals.censure', { for: totals.for })
              : translate('scrutin.totals.vote', totals)}
          </span>
        )}
      </div>
      {children}
    </article>
  )
}
