import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './vote-match-page.sass'

/** The latest votes, while the highlights download. */
export const LatestMajorVotesSkeleton: React.FC = () => (
  <RuledBones entries={5} entryLines={3} />
)

/** The vote match page while its chunk downloads. */
export const VoteMatchPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='vote-match-page'>
      <PageIntro
        lead={translate('voteMatch.lead')}
        title={translate('voteMatchPage.title')}
      />
      <Skeleton>
        <p>
          <TextBones lines={3} />
        </p>
        <div className='vote-match-columns'>
          <CardBones
            className='find-my-deputy-card'
            heading={translate('findMyDeputy.title')}
          >
            <TextBones lines={2} />
            <FieldBones />
          </CardBones>
          <CardBones
            className='latest-votes'
            heading={translate('voteMatchPage.latest.title')}
          >
            <LatestMajorVotesSkeleton />
          </CardBones>
          <CardBones
            className='how-to-read'
            heading={translate('voteMatchPage.principlesTitle')}
          >
            <RuledBones entries={4} />
          </CardBones>
        </div>
      </Skeleton>
    </div>
  )
}
