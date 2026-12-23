import type React from 'react'
import { ViewTransition } from 'react'

import {
  useSearchValue,
  VOTES_FRAGMENT
} from '@/infrastructure/router/navigation'
import { FilterBar } from '@/presentation/components/filter-bar'
import { Select, SelectItem } from '@/presentation/components/ui/select'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AssemblyVotes } from './assembly-votes'
import { type CandidateSeat, seatValueOf, yearsOf } from './candidate-seats'
import { EuropeanVotes } from './european-votes'

import './candidate-vote-list.sass'

type CandidateVoteListProps = {
  seats: readonly CandidateSeat[]
  slug: string
}

/** A candidate's own votes, one seat at a time: the address names it, the latest without one. */
export const CandidateVoteList: React.FC<CandidateVoteListProps> = ({
  seats,
  slug
}) => {
  const translate = useTranslate()
  const [seatValue, setSeat] = useSearchValue('seat', {
    clears: ['ballot', 'kind']
  })
  const seat =
    seats.find((candidate) => seatValueOf(candidate) === seatValue) ?? seats[0]

  if (seat === undefined) {
    return null
  }

  const labelOf = (candidateSeat: CandidateSeat): string => {
    const { from, to } = yearsOf(candidateSeat)

    return translate('candidate.seat.option', {
      chamber: translate(`candidate.chamber.${candidateSeat.chamber}`),
      years:
        to === null
          ? translate('candidate.years.since', { from })
          : translate('candidate.years.period', { from, to })
    })
  }

  return (
    <div className='candidate-vote-list' id={VOTES_FRAGMENT}>
      {seats.length > 1 && (
        <FilterBar legend={translate('candidate.seat.legend')}>
          <Select
            className='seat-field'
            label={translate('candidate.seat.label')}
            onChange={(key) => {
              setSeat(typeof key === 'string' ? key : null)
            }}
            value={seatValueOf(seat)}
          >
            {seats.map((option) => (
              <SelectItem id={seatValueOf(option)} key={seatValueOf(option)}>
                {labelOf(option)}
              </SelectItem>
            ))}
          </Select>
        </FilterBar>
      )}
      <ViewTransition
        default='none'
        enter='fade-reveal'
        exit='fade-leave'
        key={seatValueOf(seat)}
      >
        {seat.chamber === 'assembly' ? (
          <AssemblyVotes seat={seat} slug={slug} />
        ) : (
          <EuropeanVotes seat={seat} />
        )}
      </ViewTransition>
    </div>
  )
}
