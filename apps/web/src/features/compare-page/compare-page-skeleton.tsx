import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  ChipBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './compare-page.sass'

/** The parties, the search and the register, while the comparison downloads. */
export const ComparisonSkeleton: React.FC = () => (
  <>
    <ChipBones count={4} />
    <FieldBones className='compare-search' />
    <div className='compare-register'>
      <TabBones className='large' count={2} />
      <CardBones>
        <RuledBones entries={6} />
      </CardBones>
    </div>
  </>
)

/** The comparison page while its chunk downloads. */
export const ComparePageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='compare-page'>
      <PageIntro
        lead={<TextBones lines={4} />}
        title={translate('compare.title')}
      />
      <Skeleton>
        <TabBones className='large' count={3} />
        <ComparisonSkeleton />
      </Skeleton>
    </div>
  )
}
