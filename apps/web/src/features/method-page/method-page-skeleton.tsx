import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  RuledBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './method-page.sass'

/** The date of the data and the files read, while the catalogue downloads. */
export const SourceFilesSkeleton: React.FC = () => (
  <>
    <p>
      <TextBones />
    </p>
    <RuledBones entries={3} entryLines={3} />
  </>
)

/** The method page while its chunk downloads. */
export const MethodPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='method-page'>
      <PageIntro
        lead={translate('method.dataLead')}
        title={translate('method.title')}
      />
      <Skeleton>
        <CardBones heading={translate('method.sourcesTitle')}>
          <SourceFilesSkeleton />
        </CardBones>
        <CardBones heading={translate('method.groupPositionTitle')}>
          <p className='method-prose'>
            <TextBones lines={4} />
          </p>
        </CardBones>
      </Skeleton>
    </div>
  )
}
