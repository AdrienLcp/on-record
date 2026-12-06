import type React from 'react'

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

import './group-page.sass'

/** The positions and the votes, while the group's vote lines download. */
export const GroupRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <CardBones heading={translate('group.positions.title')}>
        <RuledBones entries={2} entryLines={5} />
      </CardBones>
      <CardBones heading={translate('group.votes.title')}>
        <FilterBar legend={translate('group.votes.filtersLegend')}>
          <TabBones className='kind-tabs' count={4} />
          <FieldBones />
        </FilterBar>
        <RuledBones entries={4} entryLines={3} />
      </CardBones>
    </>
  )
}

/** The whole record, while the group's identity downloads. */
export const GroupDossierSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <PageIntro
        before={
          <BackLink href={paths.groups}>
            {translate('group.allGroups')}
          </BackLink>
        }
        lead={translate('group.lead')}
        title={<TextBones />}
      >
        <p className='page-lead'>
          <TextBones lines={2} />
        </p>
      </PageIntro>
      <GroupRecordSkeleton />
    </>
  )
}

/** A group's page while its chunk downloads. */
export const GroupPageSkeleton: React.FC = () => (
  <div className='group-page'>
    <Skeleton>
      <GroupDossierSkeleton />
    </Skeleton>
  </div>
)
