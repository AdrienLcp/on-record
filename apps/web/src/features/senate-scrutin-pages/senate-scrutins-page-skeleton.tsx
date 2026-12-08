import type React from 'react'

import { SENATE_KIND_FILTERS } from '@/features/senate-scrutins/senate-scrutin-search'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  LoadingWords,
  Skeleton,
  TabBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senate-scrutins-page.sass'

/** The filters and the register, while the Senate's scrutins download: the list in words, a filter may empty it. */
export const SenateScrutinRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('scrutins.filtersLegend')}>
        <TabBones
          className='kind-tabs'
          labels={SENATE_KIND_FILTERS.map((kind) =>
            translate(`scrutins.kindTabs.${kind}`)
          )}
        />
        <FieldBones label={translate('senateScrutins.search')} />
        <FieldBones label={translate('scrutins.outcome.label')} />
      </FilterBar>
      <CardBones>
        <p className='record-note'>{translate('senateScrutin.nominalOnly')}</p>
        <LoadingWords />
      </CardBones>
    </>
  )
}

/** The Senate scrutins' page while its chunk downloads. */
export const SenateScrutinsPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='senate-scrutins-page'>
      <PageIntro
        lead={translate('senateScrutins.lead')}
        title={translate('senateScrutins.title')}
      />
      <Skeleton>
        <SenateScrutinRegisterSkeleton />
      </Skeleton>
    </div>
  )
}
