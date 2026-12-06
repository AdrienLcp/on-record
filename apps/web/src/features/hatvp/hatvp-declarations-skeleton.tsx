import type React from 'react'

import { CardBones, RuledBones } from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/** The declarations card while the HATVP list downloads. */
export const HatvpDeclarationsSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('hatvp.title')}>
      <RuledBones entries={2} />
    </CardBones>
  )
}
