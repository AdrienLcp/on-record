import type React from 'react'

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

import './scrutins-page.sass'

/** The filters and the register, while the scrutins download. */
export const ScrutinRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('scrutins.filtersLegend')}>
        <TabBones count={4} />
        <FieldBones />
        <FieldBones />
      </FilterBar>
      <CardBones>
        <p className='record-note'>
          <TextBones lines={2} />
        </p>
        <RuledBones entries={6} entryLines={4} />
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
