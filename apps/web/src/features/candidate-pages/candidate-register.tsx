import type React from 'react'

import {
  hasOwnVotes,
  PRESIDENTIAL_RACE,
  type RaceCandidate
} from '@/features/parties/presidential-race'
import { RaceCriterion } from '@/features/parties/race-criterion'
import { candidatePathFor } from '@/infrastructure/router/navigation'
import { travellingTo } from '@/infrastructure/router/travelling-title'
import { RecordCard } from '@/presentation/components/record-card'
import { TravellingName } from '@/presentation/components/travelling-name'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './candidate-register.sass'

const CandidateEntry: React.FC<{ candidate: RaceCandidate }> = ({
  candidate
}) => {
  const translate = useTranslate()
  const travelKey = `candidate-${candidate.slug}`
  const sitsOrSatInAssembly =
    candidate.deputyId !== null || candidate.closedLegislaturesId !== null

  return (
    <li className='candidate-entry'>
      <TextLink
        className='candidate-entry-name'
        href={candidatePathFor(candidate.slug)}
        routerOptions={travellingTo({ key: travelKey, text: candidate.name })}
      >
        <TravellingName travelKey={travelKey}>{candidate.name}</TravellingName>
      </TextLink>
      <span>{translate(`party.names.${candidate.party.id}`)}</span>
      <span className='candidate-entry-record'>
        {hasOwnVotes(candidate)
          ? [
              ...(sitsOrSatInAssembly
                ? [translate('candidates.votes.assembly')]
                : []),
              ...(candidate.europeanParliamentId === null
                ? []
                : [translate('candidates.votes.europeanParliament')])
            ].join(' · ')
          : translate('candidates.votes.none')}
      </span>
    </li>
  )
}

/** The candidates of the race and who chose them, in words that need no data: the page and its skeleton show the same card. */
export const CandidateRegister: React.FC = () => {
  const translate = useTranslate()

  return (
    <RecordCard heading={translate('candidates.listTitle')}>
      <ol className='ruled-list'>
        {PRESIDENTIAL_RACE.candidates.map((candidate) => (
          <CandidateEntry candidate={candidate} key={candidate.slug} />
        ))}
      </ol>
      <p className='record-note'>
        <RaceCriterion />
      </p>
      <p className='record-note'>{translate('candidates.officialList')}</p>
    </RecordCard>
  )
}
