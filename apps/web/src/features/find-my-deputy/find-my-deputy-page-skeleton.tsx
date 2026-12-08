import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  LoadingWords,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { FinderSources } from './finder-sources'

import './find-my-deputy-page.sass'
import './seat-card.sass'

/**
 * The deputy of a place, while the directory or the contours download: a
 * seat card and its constituency line; who holds the seat, or that nobody
 * does, is said in words.
 */
export const SeatCardSkeleton: React.FC = () => (
  <CardBones className='seat-card'>
    <p className='seat-constituency'>
      <TextBones />
    </p>
    <LoadingWords />
  </CardBones>
)

/** The commune card, its field still to come. */
const CommuneCardSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('findMyDeputy.commune.title')}>
      <FieldBones label={translate('communes.label')} />
      <p className='record-note'>{translate('findMyDeputy.commune.note')}</p>
    </CardBones>
  )
}

/** The finder page while its chunk downloads. */
export const FindMyDeputyPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='find-my-deputy-page'>
      <PageIntro
        lead={translate('findMyDeputy.lead')}
        title={translate('findMyDeputy.title')}
      />
      <Skeleton>
        <div className='finder'>
          <CommuneCardSkeleton />
          <FinderSources />
        </div>
      </Skeleton>
    </div>
  )
}
