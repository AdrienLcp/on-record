import type React from 'react'

import { HatvpDeclarationsSkeleton } from '@/features/hatvp/hatvp-declarations-skeleton'
import { KIND_FILTERS } from '@/features/scrutins/scrutin-search'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  InlineBone,
  LoadingWords,
  RuledBones,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { ArrivingTitle } from '@/presentation/components/travelling-name'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './deputy-amendment-list.sass'
import './deputy-figures.sass'
import './deputy-identity.sass'
import './deputy-page.sass'
import './deputy-vote-list.sass'

/**
 * The figures and the votes, while the deputy's vote lines download: each
 * figure as a sitting deputy's, the list in words, since a filter may empty it.
 */
export const DeputyRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <CardBones
        className='deputy-figures'
        heading={translate('deputy.record')}
      >
        <div className='figures'>
          <section className='figure'>
            <h3 className='figure-title'>
              {translate('deputy.participation.title')}
            </h3>
            <p className='figure-value'>
              <InlineBone size='short' />
            </p>
            <p className='figure-counts'>
              <TextBones lines={2} />
            </p>
            <p className='record-note'>
              {translate('deputy.participation.context')}
            </p>
          </section>
          <section className='figure'>
            <h3 className='figure-title'>
              {translate('deputy.agreement.title')}
            </h3>
            <p className='figure-value'>
              <InlineBone size='short' />
            </p>
            <p className='figure-counts'>
              <TextBones />
            </p>
            <p className='record-note'>
              {translate('deputy.agreement.context')}
            </p>
          </section>
        </div>
        <p className='record-note'>{translate('common.nominalOnly')}</p>
      </CardBones>
      <div className='deputy-vote-list'>
        <CardBones heading={translate('deputy.votes.title')}>
          <FilterBar legend={translate('deputy.votes.filtersLegend')}>
            <TabBones
              className='kind-tabs'
              labels={KIND_FILTERS.map((kind) =>
                translate(`scrutins.kindTabs.${kind}`)
              )}
            />
            <FieldBones label={translate('deputy.votes.ballotFilter')} />
          </FilterBar>
          <LoadingWords />
        </CardBones>
      </div>
    </>
  )
}

/** The amendments card, while the deputy's amendments download: the list in words, it may be empty. */
export const DeputyAmendmentsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='deputy-amendment-list'>
      <CardBones heading={translate('amendments.title')}>
        <p className='record-note'>{translate('amendments.lead')}</p>
        <p className='amendment-cosigned'>
          <InlineBone />{' '}
          <span className='record-note'>
            {translate('amendments.cosignedContext')}
          </span>
        </p>
        <LoadingWords />
      </CardBones>
    </div>
  )
}

/** The whole record, while the deputy's identity downloads. */
export const DeputyDossierSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.deputies}>
            {translate('deputy.allDeputies')}
          </BackLink>
        }
        title={<ArrivingTitle fallback={<TextBones />} />}
      >
        <div className='deputy-facts'>
          <span>
            <InlineBone size='phrase' />
          </span>
          <span>
            <InlineBone size='phrase' />
          </span>
        </div>
        <ul className='deputy-sources'>
          <li>{translate('deputy.officialPage')}</li>
          <li>
            <InlineBone size='phrase' />
          </li>
        </ul>
      </PageIntro>
      <div className='deputy-columns'>
        <div className='deputy-main'>
          <DeputyRecordSkeleton />
          <DeputyAmendmentsSkeleton />
          <HatvpDeclarationsSkeleton />
        </div>
        <aside className='deputy-aside'>
          <CardBones
            className='group-history'
            heading={translate('deputy.groupHistory.title')}
          >
            <RuledBones entries={1} />
          </CardBones>
        </aside>
      </div>
    </>
  )
}

/** A deputy's page while its chunk downloads. */
export const DeputyPageSkeleton: React.FC = () => (
  <div className='deputy-page'>
    <Skeleton>
      <DeputyDossierSkeleton />
    </Skeleton>
  </div>
)
