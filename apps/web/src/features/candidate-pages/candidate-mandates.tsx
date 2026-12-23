import type React from 'react'

import type { Period } from '@on-record/protocol/period'

import { GroupLabel } from '@/features/groups/group-label'
import type { RaceCandidate } from '@/features/parties/presidential-race'
import { dateOfDay } from '@/infrastructure/dates'
import {
  candidatePathFor,
  deputyPathFor
} from '@/infrastructure/router/navigation'
import { RecordCard } from '@/presentation/components/record-card'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { CandidateRecord } from './candidate-loader'
import { type CandidateSeat, seatValueOf } from './candidate-seats'

import './candidate-mandates.sass'

const Periods: React.FC<{ mandates: readonly Period[] }> = ({ mandates }) => {
  const translate = useTranslate()

  return mandates.map(({ from, to }) => (
    <span className='mandate-detail' key={from}>
      {to === null
        ? translate('deputy.groupHistory.from', { from: dateOfDay(from) })
        : translate('deputy.groupHistory.period', {
            from: dateOfDay(from),
            to: dateOfDay(to)
          })}
    </span>
  ))
}

const SeatEntry: React.FC<{ seat: CandidateSeat; slug: string }> = ({
  seat,
  slug
}) => {
  const translate = useTranslate()

  return (
    <li className='mandate'>
      <span className='mandate-name'>
        {translate(`candidate.chamber.${seat.chamber}`)}
      </span>
      <Periods mandates={seat.mandates} />
      {seat.chamber === 'assembly' &&
        seat.groups.map((group) => (
          <span className='mandate-detail' key={group.id}>
            <GroupLabel group={group} length='full' />
          </span>
        ))}
      <TextLink href={candidatePathFor(slug, { seat: seatValueOf(seat) })}>
        {translate('candidate.mandates.votes', { count: seat.ballots.length })}
      </TextLink>
    </li>
  )
}

type CandidateMandatesProps = {
  candidate: RaceCandidate
  record: CandidateRecord
}

/** Every parliamentary seat a candidate held, latest first, with where its votes are, or that they are not read. */
export const CandidateMandates: React.FC<CandidateMandatesProps> = ({
  candidate,
  record
}) => {
  const translate = useTranslate()
  const { deputyId, senateYearsNotRead, slug } = candidate

  return (
    <RecordCard
      className='candidate-mandates'
      heading={translate('candidate.mandates.title')}
    >
      <ol className='ruled-list'>
        {deputyId !== null && (
          <li className='mandate'>
            <span className='mandate-name'>
              {translate('candidate.chamber.assembly')}
            </span>
            <span className='mandate-detail'>
              {translate('candidate.mandates.currentLegislature')}
            </span>
            <TextLink href={deputyPathFor(deputyId)}>
              {translate('candidate.mandates.deputyPage')}
            </TextLink>
          </li>
        )}
        {record.seats.map((seat) => (
          <SeatEntry key={seatValueOf(seat)} seat={seat} slug={slug} />
        ))}
        {record.termsNotRead.map(({ mandates, term }) => (
          <li className='mandate' key={term}>
            <span className='mandate-name'>
              {translate('candidate.chamber.europeanParliament')}
            </span>
            <Periods mandates={mandates} />
            <span className='mandate-detail'>
              {translate('candidate.mandates.termNotRead')}
            </span>
          </li>
        ))}
        {senateYearsNotRead !== null && (
          <li className='mandate'>
            <span className='mandate-name'>
              {translate('candidate.chamber.senate')}
            </span>
            {senateYearsNotRead.years.map(({ from, to }) => (
              <span className='mandate-detail' key={from}>
                {translate('candidate.years.period', { from, to })}
              </span>
            ))}
            <span className='mandate-detail'>
              {translate('candidate.mandates.senateNotRead')}
            </span>
            <TextLink href={senateYearsNotRead.officialUrl} target='_blank'>
              {translate('senator.officialPage')}
            </TextLink>
          </li>
        )}
      </ol>
    </RecordCard>
  )
}
