import type React from 'react'

import { PrinciplesList } from '@/features/principles/principles-list'
import { OPEN_LICENCE_URL } from '@/features/sources/official-urls'
import { RecordCard } from '@/presentation/components/record-card'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

/**
 * How the figures are made, in words that need no data: the page and its
 * skeleton show the same cards.
 */
export const MethodNotes: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <RecordCard heading={translate('method.groupPositionTitle')}>
        <p className='method-prose'>{translate('method.groupPosition')}</p>
      </RecordCard>
      <RecordCard heading={translate('method.summariesTitle')}>
        <p className='method-prose'>{translate('method.summaries')}</p>
      </RecordCard>
      <RecordCard heading={translate('method.principlesTitle')}>
        <PrinciplesList />
      </RecordCard>
      <RecordCard heading={translate('method.licenceTitle')}>
        <p className='method-prose'>
          <RichText
            parts={translate.rich('method.licence', {
              licence: (children) => (
                <TextLink href={OPEN_LICENCE_URL} key='licence' target='_blank'>
                  {children}
                </TextLink>
              )
            })}
          />
        </p>
      </RecordCard>
    </>
  )
}
