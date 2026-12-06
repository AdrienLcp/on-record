import type React from 'react'

import { HatvpDeclarationsSkeleton } from '@/features/hatvp/hatvp-declarations-skeleton'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './deputy-page.sass'

/** The figures and the votes, while the deputy's vote lines download. */
export const DeputyRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <CardBones heading={translate('deputy.record')}>
        <RuledBones entries={2} entryLines={4} />
      </CardBones>
      <CardBones heading={translate('deputy.votes.title')}>
        <FilterBar legend={translate('deputy.votes.filtersLegend')}>
          <TabBones className='kind-tabs' count={4} />
          <FieldBones />
        </FilterBar>
        <RuledBones entries={4} entryLines={3} />
      </CardBones>
    </>
  )
}

/** The amendments card, while the deputy's amendments download. */
export const DeputyAmendmentsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('amendments.title')}>
      <RuledBones entries={3} />
    </CardBones>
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
        title={<TextBones />}
      >
        <p className='page-lead'>
          <TextBones />
          <span className='narrow-bones'>
            <TextBones lines={2} />
          </span>
        </p>
        <p className='record-note'>
          <TextBones />
          <span className='narrow-bones'>
            <TextBones />
          </span>
        </p>
      </PageIntro>
      <div className='deputy-columns'>
        <div className='deputy-main'>
          <DeputyRecordSkeleton />
          <DeputyAmendmentsSkeleton />
          <HatvpDeclarationsSkeleton />
        </div>
        <aside className='deputy-aside'>
          <CardBones heading={translate('deputy.groupHistory.title')}>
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
