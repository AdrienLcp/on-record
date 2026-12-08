import type React from 'react'

import { PartyFilterSkeleton } from '@/features/parties/party-filter-skeleton'
import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  Skeleton,
  TabBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './deputies-page.sass'

/** The filters and the list, while the directory downloads: the list in words, a filter may empty it. */
export const DeputyDirectorySkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PartyFilterSkeleton />
      <RaceDisclosure />
      <FilterBar legend={translate('deputies.filtersLegend')}>
        <FieldBones label={translate('deputies.search')} />
        <FieldBones label={translate('deputies.group')} />
        <FieldBones label={translate('deputies.department')} />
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
