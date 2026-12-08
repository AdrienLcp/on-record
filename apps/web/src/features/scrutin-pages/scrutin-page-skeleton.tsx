import type React from 'react'

import { PartyFilterSkeleton } from '@/features/parties/party-filter-skeleton'
import { RaceDisclosure } from '@/features/parties/race-disclosure'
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

import './nominal-list.sass'
import './scrutin-page.sass'

/** The party filter, while the groups download. */
export const ScrutinPartyFilterSkeleton: React.FC = () => (
  <>
    <PartyFilterSkeleton className='scrutin-party-filter' />
    <RaceDisclosure />
  </>
)

/** Each group's stance, said in words: a censure motion and a text list them differently. */
export const GroupStancesSkeleton: React.FC = () => <LoadingWords />

/** The sources, the groups and the names, while the deputies download: each list in words. */
export const ScrutinDetailsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <ul className='scrutin-sources'>
        <li>{translate('scrutin.officialPage')}</li>
      </ul>
      <CardBones
        className='group-breakdown'
        heading={translate('scrutin.groups.title')}
      />
      <CardBones
        className='nominal-list'
        heading={translate('scrutin.nominal.title')}
      />
    </>
  )
}

/**
 * The whole record, while the scrutin downloads: what was voted and how is
 * said in words, since a censure motion and a text are told apart only by
 * the record.
 */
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
      <ScrutinPartyFilterSkeleton />
      <CardBones
        className='what-was-voted'
        heading={translate('scrutin.result.title')}
      />
      <p className='record-note'>{translate('common.nominalOnly')}</p>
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
