import type React from 'react'

import { CATALOGUED_SOURCES } from '@/features/sources/source-catalogue'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  InlineBone,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { MethodNotes } from './method-notes'

import './method-page.sass'

/** The date of the data and the files read, one row per catalogued file, while the catalogue downloads. */
export const SourceFilesSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <p>
        <TextBones />
      </p>
      <ul className='ruled-list source-files'>
        {CATALOGUED_SOURCES.map((source) => (
          <li className='source-file' key={source}>
            <span className='source-name'>
              {translate(`method.source.names.${source}`)}
            </span>
            <span className='source-url'>
              <InlineBone />
            </span>
            <span className='source-date'>
              <InlineBone size='phrase' />
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

/** The method page while its chunk downloads: the notes need no data, so they stand as they are. */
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
          <p className='record-note'>{translate('common.nominalOnly')}</p>
        </CardBones>
        <MethodNotes />
      </Skeleton>
    </div>
  )
}
