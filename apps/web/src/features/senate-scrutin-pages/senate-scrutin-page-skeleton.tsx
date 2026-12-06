import type React from 'react'

import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senate-scrutin-page.sass'

/** The groups and the names, while the senators download. */
export const SenateScrutinDetailsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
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
export const SenateScrutinRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.senateScrutins}>
            {translate('senateScrutin.allScrutins')}
          </BackLink>
        }
        title={<TextBones lines={2} />}
      >
        <p className='page-lead'>
          <TextBones lines={3} />
        </p>
      </PageIntro>
      <CardBones heading={translate('scrutin.result.title')}>
        <TextBones lines={4} />
      </CardBones>
      <p>
        <TextBones lines={2} />
      </p>
      <SenateScrutinDetailsSkeleton />
    </>
  )
}

/** A Senate scrutin's page while its chunk downloads. */
export const SenateScrutinPageSkeleton: React.FC = () => (
  <div className='senate-scrutin-page'>
    <Skeleton>
      <SenateScrutinRecordSkeleton />
    </Skeleton>
  </div>
)
