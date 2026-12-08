import type React from 'react'

import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  Skeleton,
  TabBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senators-page.sass'

/** The filters and the list, while the Senate directory downloads: the list in words, a filter may empty it. */
export const SenateDirectorySkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('senators.filtersLegend')}>
        <FieldBones label={translate('deputies.search')} />
        <FieldBones label={translate('deputies.group')} />
        <TabBones
          className='scope-tabs'
          labels={[
            translate('deputies.scope.sitting'),
            translate('deputies.scope.all')
          ]}
        />
      </FilterBar>
      <CardBones />
    </>
  )
}

/** The senators' page while its chunk downloads. */
export const SenatorsPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='senators-page'>
      <PageIntro
        lead={translate('senators.lead')}
        title={translate('senators.title')}
      />
      <Skeleton>
        <SenateDirectorySkeleton />
      </Skeleton>
    </div>
  )
}
