import type React from 'react'

import { CardBones, LoadingWords } from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './hatvp-declarations.sass'

/**
 * The declarations card while the HATVP list downloads: its heading and its
 * lead, then words, since what follows ranges from nine sections to none.
 */
export const HatvpDeclarationsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <div className='hatvp-declarations'>
      <CardBones heading={translate('hatvp.title')}>
        <p className='record-note'>{translate('hatvp.lead')}</p>
        <LoadingWords />
      </CardBones>
    </div>
  )
}
