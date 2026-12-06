import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './legal-page.sass'

const HEADINGS = [
  'legal.publisher.heading',
  'legal.host.heading',
  'legal.officials.heading'
] as const

/** The legal page while its chunk downloads. */
export const LegalPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='legal-page'>
      <PageIntro
        lead={translate('legal.lead')}
        title={translate('legal.title')}
      />
      <Skeleton>
        {HEADINGS.map((heading) => (
          <CardBones heading={translate(heading)} key={heading}>
            <p className='legal-prose'>
              <TextBones lines={3} />
            </p>
          </CardBones>
        ))}
      </Skeleton>
    </div>
  )
}
