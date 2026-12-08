import type React from 'react'

import { KIND_FILTERS } from '@/features/scrutins/scrutin-search'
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

import './scrutins-page.sass'

/** The filters and the register, while the scrutins download: the list in words, a filter may empty it. */
export const ScrutinRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('scrutins.filtersLegend')}>
        <TabBones
          className='kind-tabs'
          labels={KIND_FILTERS.map((kind) =>
            translate(`scrutins.kindTabs.${kind}`)
          )}
        />
        <FieldBones label={translate('scrutins.search')} />
        <FieldBones label={translate('scrutins.outcome.label')} />
      </FilterBar>
      <CardBones>
        <p className='record-note'>{translate('common.nominalOnly')}</p>
        <LoadingWords />
      </CardBones>
    </>
  )
}

/** The scrutins' page while its chunk downloads. */
export const ScrutinsPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='scrutins-page'>
      <PageIntro
        lead={translate('scrutins.lead')}
        title={translate('scrutins.title')}
      />
      <Skeleton>
        <ScrutinRegisterSkeleton />
      </Skeleton>
    </div>
  )
}
