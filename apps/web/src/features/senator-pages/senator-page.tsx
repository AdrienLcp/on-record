import type { Result } from '@adrienlcp/result'
import type React from 'react'
import { use } from 'react'

import { HatvpDeclarations } from '@/features/hatvp/hatvp-declarations'
import { HatvpDeclarationsSkeleton } from '@/features/hatvp/hatvp-declarations-skeleton'
import {
  senateGroupsById,
  senatorFullNameOf
} from '@/features/senators/senator'
import type { DatasetError } from '@/infrastructure/api/datasets-api'
import { DatasetFailure } from '@/presentation/components/dataset-failure'
import { Main } from '@/presentation/components/main'
import { SkeletonSuspense } from '@/presentation/components/skeleton'
import { DocumentTitle } from '@/presentation/head/document-title'
import {
  documentTitleFor,
  senatorPageTitle
} from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { SenateGroupHistory, SenatorIntro } from './senator-identity'
import { type SenatorIdentity, useSenatorData } from './senator-loader'
import {
  SenatorDossierSkeleton,
  SenatorRecordSkeleton
} from './senator-page-skeleton'
import { SenatorVoteList } from './senator-vote-list'
import type { SenatorVoteLine } from './senator-votes'

import './senator-page.sass'

const SenatorRecord: React.FC<{
  identity: SenatorIdentity
  votes: Promise<Result<SenatorVoteLine[], DatasetError>>
}> = ({ identity, votes }) => {
  const lines = use(votes)

  if (lines.status === 'failure') {
    return <DatasetFailure error={lines.error} />
  }

  return (
    <SenatorVoteList
      groupById={senateGroupsById(identity.groups)}
      lines={lines.data}
    />
  )
}

const SenatorDossier: React.FC = () => {
  const translate = useTranslate()
  const { hatvp, identity, votes } = useSenatorData()
  const result = use(identity)

  if (result.status === 'failure') {
    return (
      <>
        <DocumentTitle>
          {documentTitleFor(translate('senators.title'))}
        </DocumentTitle>
        <DatasetFailure
          error={result.error}
          missingMessage={translate('senator.missing')}
        />
      </>
    )
  }

  return (
    <>
      <DocumentTitle>
        {documentTitleFor(
          senatorPageTitle(senatorFullNameOf(result.data.senator))
        )}
      </DocumentTitle>
      <SenatorIntro identity={result.data} />
      <div className='senator-columns'>
        <div className='senator-main'>
          <SkeletonSuspense skeleton={<SenatorRecordSkeleton />}>
            <SenatorRecord identity={result.data} votes={votes} />
          </SkeletonSuspense>
          <SkeletonSuspense skeleton={<HatvpDeclarationsSkeleton />}>
            <HatvpDeclarations data={hatvp} />
          </SkeletonSuspense>
        </div>
        <aside className='senator-aside'>
          <SenateGroupHistory identity={result.data} />
        </aside>
      </div>
    </>
  )
}

export const SenatorPage: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className='senator-page'>
      <SkeletonSuspense
        skeleton={
          <>
            <DocumentTitle>
              {documentTitleFor(translate('senators.title'))}
            </DocumentTitle>
            <SenatorDossierSkeleton />
          </>
        }
      >
        <SenatorDossier />
      </SkeletonSuspense>
    </Main>
  )
}
