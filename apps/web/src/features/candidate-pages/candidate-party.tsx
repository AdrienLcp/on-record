import type React from 'react'

import type { RaceCandidate } from '@/features/parties/presidential-race'
import { groupPathFor, paths } from '@/infrastructure/router/navigation'
import { RecordCard } from '@/presentation/components/record-card'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/** What the site shows of the candidate's party: its group's votes, never theirs. */
export const CandidateParty: React.FC<{
  party: RaceCandidate['party']
}> = ({ party }) => {
  const translate = useTranslate()
  const name = translate(`party.names.${party.id}`)

  return (
    <RecordCard heading={translate('candidate.party.title')}>
      {party.groupId === null ? (
        <p className='record-note'>
          {translate('candidate.party.withoutGroup', { party: name })}
        </p>
      ) : (
        <>
          <p className='record-note'>
            {translate(
              party.sitsInAllyGroup
                ? 'candidate.party.inAllyGroup'
                : 'candidate.party.withGroup',
              { party: name }
            )}
          </p>
          <ul className='ruled-list'>
            <li>
              <TextLink href={groupPathFor(party.groupId)}>
                {translate('candidate.party.groupVotes')}
              </TextLink>
            </li>
            <li>
              <TextLink href={paths.compare}>
                {translate('candidate.party.compare')}
              </TextLink>
            </li>
          </ul>
        </>
      )}
    </RecordCard>
  )
}
