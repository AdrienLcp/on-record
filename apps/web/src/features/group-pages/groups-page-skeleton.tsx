import type React from 'react'

import { PartyFilterSkeleton } from '@/features/parties/party-filter-skeleton'
import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  LoadingWords,
  Skeleton
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './groups-page.sass'

/** The filter and the register, while the groups download: the groups in words, a filter may leave none. */
export const GroupRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PartyFilterSkeleton />
      <RaceDisclosure />
      <CardBones heading={translate('groups.sitting')}>
        <LoadingWords />
        <p className='record-note'>{translate('groups.colorNote')}</p>
      </CardBones>
    </>
  )
}

/** The groups' page while its chunk downloads. */
export const GroupsPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='groups-page'>
      <PageIntro
        lead={translate('groups.lead')}
        title={translate('groups.title')}
      />
      <Skeleton>
        <GroupRegisterSkeleton />
      </Skeleton>
    </div>
  )
}
