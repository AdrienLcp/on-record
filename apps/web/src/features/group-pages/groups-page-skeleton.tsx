import type React from 'react'

import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  ChipBones,
  RuledBones,
  Skeleton
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './groups-page.sass'

/** The filter and the register, while the groups download. */
export const GroupRegisterSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <ChipBones />
      <RaceDisclosure />
      <CardBones heading={translate('groups.sitting')}>
        <RuledBones entries={8} entryLines={1} />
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
