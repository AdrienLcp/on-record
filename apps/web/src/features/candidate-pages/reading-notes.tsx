import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

/** What a list of votes does not say, folded under one line above it. */
export const ReadingNotes: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const translate = useTranslate()

  return (
    <details className='reading-notes'>
      <summary>{translate('candidate.notes.title')}</summary>
      <ul className='reading-notes-list'>{children}</ul>
    </details>
  )
}
