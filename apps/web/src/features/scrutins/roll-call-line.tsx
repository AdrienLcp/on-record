import type React from 'react'

import type { RollCallBallot } from '@on-record/protocol/european-parliament/member-record'

import { officialRollCallDocumentUrl } from '@/features/sources/official-urls'
import { relForTarget } from '@/helpers/links'
import { dateOfDay } from '@/infrastructure/dates'
import { Link } from '@/presentation/components/ui/link'
import { NewTabMark } from '@/presentation/components/ui/new-tab-mark'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { OwnBallotRows } from './own-ballot-rows'

import './ballot-beside-group.sass'
import './scrutin-register-line.sass'
import './scrutin-title-detail.sass'

type RollCallLineProps = {
  ballot: RollCallBallot
  term: number
}

/**
 * One member's vote at the European Parliament as a line of the register. It
 * is named by its text when the Parliament ties the two, by its own label
 * otherwise, and leads to its sitting day's document.
 */
export const RollCallLine: React.FC<RollCallLineProps> = ({ ballot, term }) => {
  const translate = useTranslate()
  const label = <span lang={ballot.titleLanguage}>{ballot.title}</span>

  return (
    <article className='scrutin-line'>
      <p className='scrutin-line-reference'>
        <span>
          {translate('rollCall.reference', { number: ballot.number })}
        </span>
        <span aria-hidden='true'>·</span>
        <time dateTime={ballot.date}>
          {translate('common.shortDay', { day: dateOfDay(ballot.date) })}
        </time>
      </p>
      <h3 className='scrutin-line-title'>
        <Link
          className='scrutin-line-link'
          href={officialRollCallDocumentUrl({ date: ballot.date, term })}
          rel={relForTarget({ target: '_blank' })}
          target='_blank'
        >
          {ballot.subject ?? label}
          <NewTabMark />
        </Link>
      </h3>
      {ballot.subject !== null && (
        <span className='scrutin-title-detail'>{label}</span>
      )}
      <dl className='ballot-beside-group'>
        <OwnBallotRows
          byDelegation={false}
          correction={ballot.correction}
          position={ballot.position}
        />
      </dl>
    </article>
  )
}
