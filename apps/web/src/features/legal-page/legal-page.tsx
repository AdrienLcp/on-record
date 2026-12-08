import type React from 'react'

import { Main } from '@/presentation/components/main'
import { PageIntro } from '@/presentation/components/page-intro'
import { DocumentTitle } from '@/presentation/head/document-title'
import { documentTitleFor } from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { LegalNotes } from './legal-notes'

import './legal-page.sass'

/**
 * The French LCEN's legal notice and the privacy policy, on one page every
 * footer links to: who publishes, who hosts, where the data on officials
 * comes from, what the browser keeps and sends, and the visitor's rights.
 */
export const LegalPage: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className='legal-page'>
      <DocumentTitle>
        {documentTitleFor(translate('legal.title'))}
      </DocumentTitle>
      <PageIntro
        lead={translate('legal.lead')}
        title={translate('legal.title')}
      />
      <LegalNotes />
    </Main>
  )
}
