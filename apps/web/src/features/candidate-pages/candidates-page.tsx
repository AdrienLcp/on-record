import type React from 'react'

import { Main } from '@/presentation/components/main'
import { PageIntro } from '@/presentation/components/page-intro'
import { DocumentTitle } from '@/presentation/head/document-title'
import { documentTitleFor } from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { CandidateRegister } from './candidate-register'

import './candidates-page.sass'

/** The candidates of the 2027 race, each leading to their own votes. */
export const CandidatesPage: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className='candidates-page'>
      <DocumentTitle>
        {documentTitleFor(translate('candidates.title'))}
      </DocumentTitle>
      <PageIntro
        lead={translate('candidates.lead')}
        title={translate('candidates.title')}
      />
      <CandidateRegister />
    </Main>
  )
}
