import type React from 'react'

import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  InlineBone,
  LoadingWords,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { ArrivingTitle } from '@/presentation/components/travelling-name'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senate-scrutin-page.sass'

/** The groups and the names, while the senators download: each list in words. */
export const SenateScrutinDetailsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <CardBones
        className='group-breakdown'
        heading={translate('scrutin.groups.title')}
      >
        <p className='record-note'>{translate('senateScrutin.groups.lead')}</p>
        <LoadingWords />
      </CardBones>
      <CardBones
        className='nominal-list'
        heading={translate('scrutin.nominal.title')}
      >
        <p className='record-note'>{translate('senateScrutin.nominal.lead')}</p>
        <LoadingWords />
      </CardBones>
    </>
  )
}

/** The whole record, while the scrutin downloads: what was voted is said in words. */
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
        title={<ArrivingTitle fallback={<TextBones />} />}
      >
        <p className='scrutin-reference'>
          <span>
            <InlineBone />
          </span>
          <span>
            <InlineBone size='phrase' />
          </span>
        </p>
      </PageIntro>
      <CardBones
        className='what-was-voted'
        heading={translate('scrutin.result.title')}
      />
      <p className='record-note'>{translate('senateScrutin.nominalOnly')}</p>
      <ul className='scrutin-sources'>
        <li>{translate('senateScrutin.officialPage')}</li>
        <li>
          <InlineBone size='phrase' /> <InlineBone />
        </li>
      </ul>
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
