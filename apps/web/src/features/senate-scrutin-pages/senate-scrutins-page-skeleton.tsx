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

import './senate-scrutins-page.sass'

/** The filters and the register, while the Senate's scrutins download. */
export const SenateScrutinRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <FilterBar legend={translate('scrutins.filtersLegend')}>
        <TabBones count={3} />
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
