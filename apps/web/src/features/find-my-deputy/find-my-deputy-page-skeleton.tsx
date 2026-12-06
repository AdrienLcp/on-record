import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './find-my-deputy-page.sass'
import './seat-card.sass'

/** The deputy of a place, while the directory or the contours download. */
export const SeatCardSkeleton: React.FC = () => (
  <CardBones className='seat-card'>
    <RuledBones entries={2} entryLines={3} />
  </CardBones>
)

/** The commune card, its field still to come. */
const CommuneCardSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('findMyDeputy.commune.title')}>
      <FieldBones />
      <p className='record-note'>
        <TextBones lines={2} />
      </p>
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
          <CardBones heading={translate('findMyDeputy.sources.title')}>
            <RuledBones entries={5} entryLines={1} />
          </CardBones>
        </div>
      </Skeleton>
    </div>
  )
}
