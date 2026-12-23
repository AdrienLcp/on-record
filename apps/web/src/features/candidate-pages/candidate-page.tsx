import type React from 'react'
import { use } from 'react'

import {
  hasOwnVotes,
  type RaceCandidate
} from '@/features/parties/presidential-race'
import {
  officialDeputyUrl,
  officialEuropeanParliamentMemberUrl
} from '@/features/sources/official-urls'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { DatasetFailure } from '@/presentation/components/dataset-failure'
import { Main } from '@/presentation/components/main'
import { PageIntro } from '@/presentation/components/page-intro'
import { RecordCard } from '@/presentation/components/record-card'
import { SkeletonSuspense } from '@/presentation/components/skeleton'
import { TravellingName } from '@/presentation/components/travelling-name'
import { TextLink } from '@/presentation/components/ui/text-link'
import { DocumentTitle } from '@/presentation/head/document-title'
import {
  candidatePageTitle,
  documentTitleFor
} from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import {
  type CandidateRecordResult,
  useCandidateData
} from './candidate-loader'
import { CandidateMandates } from './candidate-mandates'
import {
  CandidateMandatesSkeleton,
  CandidateVotesSkeleton
} from './candidate-page-skeleton'
import { CandidateParty } from './candidate-party'
import { CandidateVoteList } from './candidate-vote-list'

import './candidate-identity.sass'
import './candidate-page.sass'

const CandidateIntro: React.FC<{ candidate: RaceCandidate }> = ({
  candidate
}) => {
  const translate = useTranslate()
  const { closedLegislaturesId, deputyId, europeanParliamentId, name, party } =
    candidate
  const assemblyId = deputyId ?? closedLegislaturesId

  return (
    <PageIntro
      before={
        <BackLink href={paths.candidates}>
          {translate('candidate.allCandidates')}
        </BackLink>
      }
      title={
        <TravellingName travelKey={`candidate-${candidate.slug}`}>
          {name}
        </TravellingName>
      }
    >
      <p className='candidate-facts'>
        {translate('candidate.standing', {
          party: translate(`party.names.${party.id}`)
        })}
      </p>
      {(assemblyId !== null || europeanParliamentId !== null) && (
        <ul className='candidate-sources'>
          {assemblyId !== null && (
            <li>
              <TextLink href={officialDeputyUrl(assemblyId)} target='_blank'>
                {translate('deputy.officialPage')}
              </TextLink>
            </li>
          )}
          {europeanParliamentId !== null && (
            <li>
              <TextLink
                href={officialEuropeanParliamentMemberUrl(europeanParliamentId)}
                target='_blank'
              >
                {translate('candidate.europeanParliamentPage')}
              </TextLink>
            </li>
          )}
        </ul>
      )}
    </PageIntro>
  )
}

type RecordRegionProps = {
  candidate: RaceCandidate
  record: CandidateRecordResult
}

const Votes: React.FC<RecordRegionProps> = ({ candidate, record }) => {
  const result = use(record)

  return result.status === 'failure' ? (
    <DatasetFailure error={result.error} />
  ) : (
    <CandidateVoteList seats={result.data.seats} slug={candidate.slug} />
  )
}

/** The votes region says a failure: said twice, it would read as two. */
const Mandates: React.FC<RecordRegionProps> = ({ candidate, record }) => {
  const result = use(record)

  return result.status === 'failure' ? null : (
    <CandidateMandates candidate={candidate} record={result.data} />
  )
}

const CandidateDossier: React.FC<RecordRegionProps> = ({
  candidate,
  record
}) => {
  const translate = useTranslate()

  return (
    <>
      <CandidateIntro candidate={candidate} />
      <div className='candidate-columns'>
        <div className='candidate-main'>
          {hasOwnVotes(candidate) ? (
            <SkeletonSuspense skeleton={<CandidateVotesSkeleton />}>
              <Votes candidate={candidate} record={record} />
            </SkeletonSuspense>
          ) : (
            <RecordCard heading={translate('candidate.withoutVotes.title')}>
              <p>
                {translate('candidate.withoutVotes.text', {
                  name: candidate.name
                })}
              </p>
              <p className='record-note'>
                {translate('candidate.withoutVotes.context')}
              </p>
            </RecordCard>
          )}
        </div>
        <aside className='candidate-aside'>
          {hasOwnVotes(candidate) && (
            <SkeletonSuspense skeleton={<CandidateMandatesSkeleton />}>
              <Mandates candidate={candidate} record={record} />
            </SkeletonSuspense>
          )}
          <CandidateParty party={candidate.party} />
        </aside>
      </div>
    </>
  )
}

/** One candidate of the 2027 race: their own votes, wherever they sat. */
export const CandidatePage: React.FC = () => {
  const translate = useTranslate()
  const data = useCandidateData()

  return (
    <Main className='candidate-page'>
      <DocumentTitle>
        {documentTitleFor(
          data === null
            ? translate('candidates.title')
            : candidatePageTitle(data.candidate.name)
        )}
      </DocumentTitle>
      {data === null ? (
        <DatasetFailure
          error='missing'
          missingMessage={translate('candidate.missing')}
        />
      ) : (
        <CandidateDossier candidate={data.candidate} record={data.record} />
      )}
    </Main>
  )
}
