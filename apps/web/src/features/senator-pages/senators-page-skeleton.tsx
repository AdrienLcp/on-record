import type React from 'react'

import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TabBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senators-page.sass'

/** The filters and the list, while the Senate directory downloads. */
export const SenateDirectorySkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('senators.filtersLegend')}>
        <FieldBones />
        <FieldBones />
        <TabBones className='scope-tabs' count={2} />
      </FilterBar>
      <CardBones>
        <RuledBones entries={8} />
      </CardBones>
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
