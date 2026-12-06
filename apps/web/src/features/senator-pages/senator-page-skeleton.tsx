import type React from 'react'

import { HatvpDeclarationsSkeleton } from '@/features/hatvp/hatvp-declarations-skeleton'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  RuledBones,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './senator-page.sass'

/** The votes card, while the senator's vote lines download. */
export const SenatorRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <CardBones heading={translate('deputy.votes.title')}>
      <TextBones lines={3} />
      <FilterBar legend={translate('deputy.votes.filtersLegend')}>
        <TabBones className='kind-tabs' count={4} />
        <FieldBones />
      </FilterBar>
      <RuledBones entries={4} entryLines={3} />
    </CardBones>
  )
}

/** The whole record, while the senator's identity downloads. */
export const SenatorDossierSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.senators}>
            {translate('senator.allSenators')}
          </BackLink>
        }
        title={<TextBones lines={2} />}
      >
        <p className='page-lead'>
          <TextBones lines={4} />
        </p>
        <p className='record-note'>
          <TextBones />
        </p>
      </PageIntro>
      <div className='senator-columns'>
        <div className='senator-main'>
          <SenatorRecordSkeleton />
          <HatvpDeclarationsSkeleton />
        </div>
        <aside className='senator-aside'>
          <CardBones heading={translate('senator.groupHistory.title')}>
            <RuledBones entries={1} />
          </CardBones>
        </aside>
      </div>
    </>
  )
}

/** A senator's page while its chunk downloads. */
export const SenatorPageSkeleton: React.FC = () => (
  <div className='senator-page'>
    <Skeleton>
      <SenatorDossierSkeleton />
    </Skeleton>
  </div>
)
