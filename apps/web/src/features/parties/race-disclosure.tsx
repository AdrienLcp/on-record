import type React from 'react'

import { candidatePathFor } from '@/infrastructure/router/navigation'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { PRESIDENTIAL_RACE, type RaceCandidate } from './presidential-race'
import { RaceCriterion } from './race-criterion'

import './race-disclosure.sass'

const hasVotesToShow = (candidate: RaceCandidate): boolean =>
  candidate.party.groupId !== null || candidate.deputyId !== null

/** A candidate and their party; the name opens their page. */
const CandidateLine: React.FC<{ candidate: RaceCandidate }> = ({
  candidate
}) => {
  const translate = useTranslate()

  return (
    <RichText
      parts={translate.rich(
        hasVotesToShow(candidate)
          ? 'party.candidate'
          : 'party.candidateWithoutVotes',
        {
          name: candidate.name,
          party: translate(`party.names.${candidate.party.id}`),
          person: (children) => (
            <TextLink href={candidatePathFor(candidate.slug)} key='person'>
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
  return (
    <div className='race-disclosure'>
      <p>
        <RaceCriterion /> {translate('party.readThroughGroups')}
      </p>
      <ul className='race-candidates'>
        {PRESIDENTIAL_RACE.candidates.map((candidate) => (
          <li key={candidate.party.id}>
            <CandidateLine candidate={candidate} />
          </li>
        ))}
      </ul>
    </div>
  )
}
