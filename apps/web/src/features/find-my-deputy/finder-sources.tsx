import type React from 'react'

import { RecordCard } from '@/presentation/components/record-card'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

/** The files this page reads, each cited where it is used. */
const FINDER_SOURCES = [
  {
    key: 'communeTable',
    url: 'https://www.data.gouv.fr/datasets/circonscriptions-legislatives-table-de-correspondance-des-communes-et-des-cantons-pour-les-elections-legislatives-de-2012-et-sa-mise-a-jour-pour-les-elections-legislatives-2017/'
  },
  {
    key: 'communes',
    url: 'https://www.insee.fr/fr/information/8740218'
  },
  {
    key: 'postcodes',
    url: 'https://www.data.gouv.fr/datasets/base-officielle-des-codes-postaux/'
  },
  {
    key: 'contours',
    url: 'https://www.data.gouv.fr/datasets/contours-geographiques-des-circonscriptions-legislatives/'
  },
  {
    key: 'addresses',
    url: 'https://adresse.data.gouv.fr/'
  }
] as const

/** Where the answer comes from: fixed, so the page's skeleton shows it as it is. */
export const FinderSources: React.FC = () => {
  const translate = useTranslate()

  return (
    <RecordCard
      className='finder-sources'
      heading={translate('findMyDeputy.sources.title')}
    >
      <ul className='ruled-list'>
        {FINDER_SOURCES.map(({ key, url }) => (
          <li key={key}>
            <TextLink href={url} target='_blank'>
              {translate(`findMyDeputy.sources.${key}`)}
            </TextLink>
          </li>
        ))}
      </ul>
      <p className='record-note'>{translate('findMyDeputy.sources.licence')}</p>
    </RecordCard>
  )
}
