import type React from 'react'

import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  ChipBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TabBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './deputies-page.sass'

/** The filters and the list, while the directory downloads. */
export const DeputyDirectorySkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <ChipBones />
      <RaceDisclosure />
      <FilterBar legend={translate('deputies.filtersLegend')}>
        <FieldBones />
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

/** The deputies' page while its chunk downloads. */
export const DeputiesPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='deputies-page'>
      <PageIntro
        lead={translate('deputies.lead')}
        title={translate('deputies.title')}
      />
      <Skeleton>
        <DeputyDirectorySkeleton />
      </Skeleton>
    </div>
  )
}
