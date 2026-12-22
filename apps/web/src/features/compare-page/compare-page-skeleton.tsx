import type React from 'react'

import { RaceChipBones } from '@/features/parties/party-filter-skeleton'
import { PRESIDENTIAL_RACE } from '@/features/parties/presidential-race'
import { searchParamNames } from '@/infrastructure/router/navigation'
import type { PageSkeletonProps } from '@/infrastructure/router/page-skeletons'
import { PageIntro } from '@/presentation/components/page-intro'
import { RecordCard } from '@/presentation/components/record-card'
import {
  ChipBone,
  FieldBones,
  InlineBone,
  LoadingWords,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { parseComparedView } from './compared-view-search-value'
import {
  COMPARED_KINDS,
  COMPARED_VIEWS,
  parseAgreement,
  parseComparedKind
} from './party-comparison'

import './agreement-digest.sass'
import './compare-page.sass'
import './compared-parties-field.sass'

type ComparisonSkeletonProps = {
  /** The query string of the address being opened: the view, the kind and the agreement it asks for. */
  search: URLSearchParams
}

/**
 * The parties, the search and the register, while the comparison downloads:
 * the register's heading and notes stand as the address asks for them, its
 * lines are said in words, since a filter may leave none.
 */
export const ComparisonSkeleton: React.FC<ComparisonSkeletonProps> = ({
  search
}) => {
  const translate = useTranslate()
  const view = parseComparedView(search.get(searchParamNames.view))
  const kind = parseComparedKind(search.get(searchParamNames.kind))
  const parsedAgreement = parseAgreement(search.get(searchParamNames.agreement))
  const agreement =
    view !== 'camps' && parsedAgreement === 'together' ? 'all' : parsedAgreement
  const listsTexts = view !== 'camps'

  return (
    <>
      <div className='compared-parties'>
        <div className='compared-parties-row'>
          <span className='compared-parties-label'>
            {translate('compare.parties')}
          </span>
          <span className='toggle-chips'>
            <RaceChipBones />
            {PRESIDENTIAL_RACE.partiesWithoutGroup.map((party) => (
              <ChipBone key={party.id}>
                {translate(`party.names.${party.id}`)}
                <span className='compared-party-group'>
                  {translate('party.noVote')}
                </span>
              </ChipBone>
            ))}
          </span>
        </div>
        <details className='race-details'>
          <summary>{translate('compare.why')}</summary>
        </details>
      </div>
      <FieldBones
        className='compare-search'
        label={translate('compare.search')}
      />
      {view === 'camps' && (
        <div className='agreement-digest'>
          <p className='agreement-line'>
            <TextBones lines={3} />
          </p>
          <p className='agreement-actions'>
            <span className='control-bone' />
            <span className='control-bone' />
          </p>
        </div>
      )}
      <div className='compare-register'>
        <TabBones
          className='large'
          labels={COMPARED_KINDS.map((each) =>
            translate(`compare.kinds.${each}`)
          )}
        />
        <RecordCard
          className='compare-card'
          heading={
            listsTexts
              ? translate(
                  `compare.texts.heading.${kind}.${agreement === 'split' ? 'split' : 'all'}`
                )
              : translate(`compare.heading.${kind}.${agreement}`)
          }
          reference={<InlineBone />}
        >
          {listsTexts && (
            <span className='compare-split'>
              {translate(`compare.texts.onlySplit.${kind}`)}
            </span>
          )}
          <LoadingWords />
          <div className='compare-notes'>
            {listsTexts && kind === 'solemn' && (
              <p className='record-note'>
                {translate('compare.texts.grouping')}
              </p>
            )}
            <p className='record-note'>{translate(`compare.notes.${kind}`)}</p>
            <p className='record-note'>{translate('common.nominalOnly')}</p>
          </div>
        </RecordCard>
      </div>
    </>
  )
}

/** The comparison page while its chunk downloads, on the view its address asks for. */
export const ComparePageSkeleton: React.FC<PageSkeletonProps> = ({
  search
}) => {
  const translate = useTranslate()
  const view = parseComparedView(search.get(searchParamNames.view))

  return (
    <div className='compare-page'>
      <PageIntro
        lead={translate(`compare.lead.${view}`)}
        title={translate('compare.title')}
      />
      <Skeleton>
        <TabBones
          className='large'
          labels={COMPARED_VIEWS.map((each) =>
            translate(`compare.views.${each}`)
          )}
        />
        <ComparisonSkeleton search={search} />
      </Skeleton>
    </div>
  )
}
