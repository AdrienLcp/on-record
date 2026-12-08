import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import { Skeleton } from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { LegalNotes } from './legal-notes'

import './legal-page.sass'

/** The legal page while its chunk downloads: its sections need no data, so they stand as they are. */
export const LegalPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='legal-page'>
      <PageIntro
        lead={translate('legal.lead')}
        title={translate('legal.title')}
      />
      <Skeleton>
        <LegalNotes />
      </Skeleton>
    </div>
  )
}
