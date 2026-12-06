import type React from 'react'

import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  ChipBones,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './scrutin-page.sass'

/** The party filter, while the groups download. */
export const ScrutinPartyFilterSkeleton: React.FC = () => (
  <>
    <ChipBones />
    <RaceDisclosure />
  </>
)

/** Each group's stance, while the groups download. */
export const GroupStancesSkeleton: React.FC = () => (
  <RuledBones entries={3} entryLines={1} />
)

/** The sources, the groups and the names, while the deputies download. */
export const ScrutinDetailsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <p>
        <TextBones lines={2} />
      </p>
      <CardBones heading={translate('scrutin.groups.title')}>
        <RuledBones entries={4} />
      </CardBones>
      <CardBones heading={translate('scrutin.nominal.title')}>
        <RuledBones entries={4} entryLines={1} />
      </CardBones>
    </>
  )
}

/** The whole record, while the scrutin downloads. */
export const ScrutinRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.scrutins}>
            {translate('scrutin.allScrutins')}
          </BackLink>
        }
        title={<TextBones lines={2} />}
      >
        <p className='page-lead'>
          <TextBones lines={3} />
        </p>
      </PageIntro>
      <ScrutinPartyFilterSkeleton />
      <CardBones heading={translate('scrutin.result.title')}>
        <TextBones lines={3} />
        <GroupStancesSkeleton />
      </CardBones>
      <ScrutinDetailsSkeleton />
    </>
  )
}

/** A scrutin's page while its chunk downloads. */
export const ScrutinPageSkeleton: React.FC = () => (
  <div className='scrutin-page'>
    <Skeleton>
      <ScrutinRecordSkeleton />
    </Skeleton>
  </div>
)
