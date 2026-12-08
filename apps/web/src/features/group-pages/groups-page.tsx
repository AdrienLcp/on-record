import type React from 'react'
import { use } from 'react'

import type { Group } from '@on-record/protocol/assembly/group'

import type { Directory } from '@/features/deputies/directory-api'
import { GroupLabel } from '@/features/groups/group-label'
import {
  activeGroupsBySize,
  sittingMemberCounts
} from '@/features/groups/group-members'
import { PartyFilter } from '@/features/parties/party-filter'
import { RaceDisclosure } from '@/features/parties/race-disclosure'
import { usePartySelection } from '@/features/parties/use-party-selection'
import { dateOfDay } from '@/infrastructure/dates'
import {
  deputiesPathFor,
  groupPathFor
} from '@/infrastructure/router/navigation'
import { travellingTo } from '@/infrastructure/router/travelling-title'
import { DatasetFailure } from '@/presentation/components/dataset-failure'
import { Main } from '@/presentation/components/main'
import { PageIntro } from '@/presentation/components/page-intro'
import { RecordCard } from '@/presentation/components/record-card'
import { SkeletonSuspense } from '@/presentation/components/skeleton'
import { TravellingName } from '@/presentation/components/travelling-name'
import { TextLink } from '@/presentation/components/ui/text-link'
import { DocumentTitle } from '@/presentation/head/document-title'
import { documentTitleFor } from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useGroupsData } from './groups-loader'
import { GroupRegisterSkeleton } from './groups-page-skeleton'

import './groups-page.sass'

/** `memberCount` is `null` for a dissolved group, whose members now sit elsewhere. */
const GroupEntry: React.FC<{ group: Group; memberCount: number | null }> = ({
  group,
  memberCount
}) => {
  const translate = useTranslate()

  return (
    <div className='group-entry'>
      <span className='group-entry-name'>
        <TextLink
          href={groupPathFor(group.id)}
          routerOptions={travellingTo({
            key: `group-${group.id}`,
            text: group.name
          })}
        >
          <TravellingName travelKey={`group-${group.id}`}>
            <GroupLabel group={group} length='full' />
          </TravellingName>
        </TextLink>
        <span className='group-entry-acronym'>{group.shortName}</span>
      </span>
      {memberCount !== null && (
        <TextLink
          className='group-entry-members'
          href={deputiesPathFor({ group: group.id })}
        >
          {translate('groups.members', { count: memberCount })}
        </TextLink>
      )}
      {group.to !== null && (
        <span className='group-entry-dissolved'>
          {translate('groups.dissolved', { to: dateOfDay(group.to) })}
        </span>
      )}
    </div>
  )
}

const GroupRegister: React.FC<{ directory: Directory }> = ({ directory }) => {
  const translate = useTranslate()
  const parties = usePartySelection()
  const counts = sittingMemberCounts(directory.deputies)
  const sitting = activeGroupsBySize({ counts, groups: directory.groups })
  const shownSitting = sitting.filter((group) => parties.showsGroup(group.id))
  const dissolved = directory.groups.filter(
    (group) => group.to !== null && parties.showsGroup(group.id)
  )

  return (
    <>
      <PartyFilter groups={sitting} selection={parties} />
      <RaceDisclosure />
      <RecordCard heading={translate('groups.sitting')}>
        {shownSitting.length === 0 && (
          <p className='record-note'>{translate('party.noGroupShown')}</p>
        )}
        <ol className='ruled-list'>
          {shownSitting.map((group) => (
            <li key={group.id}>
              <GroupEntry
                group={group}
                memberCount={counts.get(group.id) ?? 0}
              />
            </li>
          ))}
        </ol>
        <p className='record-note'>{translate('groups.colorNote')}</p>
      </RecordCard>
      {dissolved.length > 0 && (
        <RecordCard heading={translate('groups.formerTitle')}>
          <ol className='ruled-list'>
            {dissolved.map((group) => (
              <li key={group.id}>
                <GroupEntry group={group} memberCount={null} />
              </li>
            ))}
          </ol>
        </RecordCard>
      )}
    </>
  )
}

const RegisterOrFailure: React.FC = () => {
  const { directory } = useGroupsData()
  const result = use(directory)

  return result.status === 'failure' ? (
    <DatasetFailure error={result.error} />
  ) : (
    <GroupRegister directory={result.data} />
  )
}

export const GroupsPage: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className='groups-page'>
      <DocumentTitle>
        {documentTitleFor(translate('groups.title'))}
      </DocumentTitle>
      <PageIntro
        lead={translate('groups.lead')}
        title={translate('groups.title')}
      />
      <SkeletonSuspense skeleton={<GroupRegisterSkeleton />}>
        <RegisterOrFailure />
      </SkeletonSuspense>
    </Main>
  )
}
