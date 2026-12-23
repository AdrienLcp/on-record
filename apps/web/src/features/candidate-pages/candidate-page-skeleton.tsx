import type React from 'react'

import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  InlineBone,
  LoadingWords,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { ArrivingTitle } from '@/presentation/components/travelling-name'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './candidate-identity.sass'
import './candidate-page.sass'

/** The votes, while the record downloads: the filters depend on the seat. */
export const CandidateVotesSkeleton: React.FC = () => {
  const translate = useTranslate()

  return <CardBones heading={translate('deputy.votes.title')} />
}

export const CandidateMandatesSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('candidate.mandates.title')}>
      <RuledBones entries={2} entryLines={3} />
    </CardBones>
  )
}

/**
 * A candidate's page while its chunk downloads. Whether they ever sat is not
 * known yet, so the record is said in words.
 */
export const CandidatePageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='candidate-page'>
      <Skeleton>
        <PageIntro
          before={
            <BackLink href={paths.candidates}>
              {translate('candidate.allCandidates')}
            </BackLink>
          }
          title={<ArrivingTitle fallback={<TextBones />} />}
        >
          <p className='candidate-facts'>
            <InlineBone size='phrase' />
          </p>
        </PageIntro>
        <LoadingWords />
      </Skeleton>
    </div>
  )
}
