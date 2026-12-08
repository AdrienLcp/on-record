import type React from 'react'

import { HatvpDeclarationsSkeleton } from '@/features/hatvp/hatvp-declarations-skeleton'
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

import './senator-identity.sass'
import './senator-page.sass'

/**
 * The votes card, while the senator's vote lines download: its note, then
 * words, since a senator with no vote yet gets no filters either.
 */
export const SenatorRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='senator-vote-list'>
      <CardBones heading={translate('deputy.votes.title')}>
        <p className='record-note'>
          {translate('senator.votes.noParticipation')}
        </p>
        <LoadingWords />
      </CardBones>
    </div>
  )
}

/** The whole record, while the senator's identity downloads. */
export const SenatorDossierSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.senators}>
            {translate('senator.allSenators')}
          </BackLink>
        }
        title={<ArrivingTitle fallback={<TextBones />} />}
      >
        <div className='senator-facts'>
          <span>
            <InlineBone size='phrase' />
          </span>
          <span>
            <InlineBone size='phrase' />
          </span>
        </div>
        <ul className='senator-sources'>
          <li>{translate('senator.officialPage')}</li>
          <li>
            <InlineBone size='phrase' />
          </li>
        </ul>
      </PageIntro>
      <div className='senator-columns'>
        <div className='senator-main'>
          <SenatorRecordSkeleton />
          <HatvpDeclarationsSkeleton />
        </div>
        <aside className='senator-aside'>
          <CardBones
            className='senate-group-history'
            heading={translate('senator.groupHistory.title')}
          >
            <RuledBones entries={1} />
          </CardBones>
        </aside>
      </div>
    </>
  )
}

/** A senator's page while its chunk downloads. */
export const SenatorPageSkeleton: React.FC = () => (
  <div className='senator-page'>
    <Skeleton>
      <SenatorDossierSkeleton />
    </Skeleton>
  </div>
)
