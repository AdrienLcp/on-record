import type React from 'react'

import { dateOfDay } from '@/infrastructure/dates'
import { deputyPathFor } from '@/infrastructure/router/navigation'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { PRESIDENTIAL_RACE, type RaceCandidate } from './presidential-race'

import './race-disclosure.sass'

const hasVotesToShow = (candidate: RaceCandidate): boolean =>
  candidate.party.groupId !== null || candidate.deputyId !== null

/** A candidate and their party; the name opens their own page when they have one. */
const CandidateLine: React.FC<{ candidate: RaceCandidate }> = ({
  candidate
}) => {
  const translate = useTranslate()
  const { deputyId } = candidate

  return (
    <RichText
      parts={translate.rich(
        hasVotesToShow(candidate)
          ? 'party.candidate'
          : 'party.candidateWithoutVotes',
        {
          name: candidate.name,
          party: translate(`party.names.${candidate.party.id}`),
          person: (children) =>
            deputyId === null ? (
              children
            ) : (
              <TextLink href={deputyPathFor(deputyId)} key='person'>
                {children}
              </TextLink>
            )
        }
      )}
    />
  )
}

/** Who chose the candidates of the race, on what criterion and when (principle 7). */
export const RaceDisclosure: React.FC = () => {
  const translate = useTranslate()
  const { candidates, polls } = PRESIDENTIAL_RACE

  return (
    <div className='race-disclosure'>
      <p>
        <RichText
          parts={translate.rich('party.disclosure', {
            count: polls.count,
            days: polls.windowDays,
            from: dateOfDay(polls.from),
            polls: (children) => (
              <TextLink href={polls.sourceUrl} key='polls' target='_blank'>
                {children}
              </TextLink>
            ),
            strong: (children) => <strong key='strong'>{children}</strong>,
            threshold: PRESIDENTIAL_RACE.thresholdPercent,
            to: dateOfDay(polls.to),
            updatedOn: dateOfDay(PRESIDENTIAL_RACE.updatedOn)
          })}
        />
      </p>
      <ul className='race-candidates'>
        {candidates.map((candidate) => (
          <li key={candidate.party.id}>
            <CandidateLine candidate={candidate} />
          </li>
        ))}
      </ul>
    </div>
  )
}
