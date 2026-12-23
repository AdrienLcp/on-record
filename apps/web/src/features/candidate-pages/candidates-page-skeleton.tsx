import type React from 'react'

import { PageIntro } from '@/presentation/components/page-intro'
import { Skeleton } from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { CandidateRegister } from './candidate-register'

import './candidates-page.sass'

/** The candidates' page while its chunk downloads: the list needs no data, so it stands as it is. */
export const CandidatesPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='candidates-page'>
      <PageIntro
        lead={translate('candidates.lead')}
        title={translate('candidates.title')}
      />
      <Skeleton>
        <CandidateRegister />
      </Skeleton>
    </div>
  )
}
