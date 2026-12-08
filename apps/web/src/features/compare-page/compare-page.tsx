import type React from 'react'
import { use } from 'react'

import { usePartySelection } from '@/features/parties/use-party-selection'
import {
  groupPathFor,
  useCurrentSearch,
  useSearchValue
} from '@/infrastructure/router/navigation'
import { DatasetFailure } from '@/presentation/components/dataset-failure'
import { Main } from '@/presentation/components/main'
import { PageIntro } from '@/presentation/components/page-intro'
import { RecordCard } from '@/presentation/components/record-card'
import { SkeletonSuspense } from '@/presentation/components/skeleton'
import { SearchField } from '@/presentation/components/ui/search-field'
import { TextLink } from '@/presentation/components/ui/text-link'
import {
  ToggleButton,
  ToggleButtonGroup
} from '@/presentation/components/ui/toggle-button-group'
import { DocumentTitle } from '@/presentation/head/document-title'
import { documentTitleFor } from '@/presentation/head/page-heads'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { AgreementDigest } from './agreement-digest'
import { CampList } from './camp-list'
import { type Comparison, useCompareData } from './compare-loader'
import { ComparisonSkeleton } from './compare-page-skeleton'
import { ComparedPartiesField } from './compared-parties-field'
import {
  comparedViewSearchValue,
  parseComparedView
} from './compared-view-search-value'
import {
  type Agreement,
  agreementSearchValue,
  COMPARED_KINDS,
  COMPARED_VIEWS,
  type ComparedParty,
  type ComparedView,
  comparedKindSearchValue,
  comparedPartiesOf,
  compareVotes,
  countVotesOfKind,
  parseAgreement,
  parseComparedKind
} from './party-comparison'
import { TextList } from './text-list'
import { comparedTextsOf, countTextsOfKind } from './text-readings'
import { VoteLedger } from './vote-ledger'

import './compare-page.sass'

/** One party chosen: nothing to set beside it, but its group's page has every vote. */
const NothingToCompare: React.FC<{ compared: ComparedParty }> = ({
  compared
}) => {
  const translate = useTranslate()

  return (
    <RecordCard heading={translate('compare.onlyOne.title')}>
      <p className='compare-only-one'>
        <RichText
          parts={translate.rich('compare.onlyOne.text', {
            acronym:
              compared.group?.shortName ??
              translate(`party.names.${compared.party.id}`),
            group: (children) => (
              <TextLink href={groupPathFor(compared.party.groupId)} key='group'>
                {children}
              </TextLink>
            ),
            party: translate(`party.names.${compared.party.id}`),
            strong: (children) => <strong key='strong'>{children}</strong>
          })}
        />
      </p>
    </RecordCard>
  )
}

/** What an empty list says, by what emptied it. */
const EMPTY_LIST_KEYS = {
  all: 'compare.empty.noMatch',
  split: 'compare.empty.noSplit',
  together: 'compare.empty.noTogether'
} as const satisfies Record<Agreement, string>

const ComparisonView: React.FC<{
  comparison: Comparison
  view: ComparedView
}> = ({ comparison, view }) => {
  const translate = useTranslate()
  const parties = usePartySelection()
  const [kindValue, setKind] = useSearchValue('kind')
  const [agreementValue, setAgreementValue] = useSearchValue('agreement')
  const [query, setQuery] = useSearchValue('query')
  const parsedAgreement = parseAgreement(agreementValue)
  const filters = {
    // Only the camps offer the agreements: elsewhere such a link opens on every vote.
    agreement:
      view !== 'camps' && parsedAgreement === 'together'
        ? 'all'
        : parsedAgreement,
    kind: parseComparedKind(kindValue),
    query: query ?? ''
  } as const
  const setAgreement = (agreement: Agreement) =>
    setAgreementValue(agreementSearchValue(agreement))
  const compared: ComparedParty[] = comparedPartiesOf(parties.choices).map(
    (party) => ({
      group: comparison.groups.find((group) => group.id === party.groupId),
      party
    })
  )
  const { matching, shown, split, together } = compareVotes({
    filters,
    groupIds: compared.map((each) => each.party.groupId),
    votes: comparison.votes
  })
  const texts = comparedTextsOf({ kind: filters.kind, votes: matching })
  const splitTexts = texts.filter((text) =>
    text.readings.some((reading) => split.includes(reading))
  )
  const shownTexts = filters.agreement === 'split' ? splitTexts : texts
  const listsTexts = view !== 'camps'
  const listed = listsTexts
    ? {
        heading: translate(
          `compare.texts.heading.${filters.kind}.${filters.agreement === 'split' ? 'split' : 'all'}`
        ),
        onlySplit: translate(`compare.texts.onlySplit.${filters.kind}`),
        shown: shownTexts.length,
        split: splitTexts.length,
        total: texts.length
      }
    : {
        heading: translate(
          `compare.heading.${filters.kind}.${filters.agreement}`
        ),
        onlySplit: translate('compare.onlySplit'),
        shown: shown.length,
        split: split.length,
        total: matching.length
      }
  const [onlyCompared] = compared

  return (
    <>
      <ComparedPartiesField groups={comparison.groups} selection={parties} />
      <SearchField
        className='compare-search'
        label={translate('compare.search')}
        onChange={setQuery}
        value={query ?? ''}
      />
      {compared.length === 1 && onlyCompared !== undefined ? (
        <NothingToCompare compared={onlyCompared} />
      ) : (
        <>
          {view === 'camps' && matching.length > 0 && (
            <AgreementDigest
              agreement={filters.agreement}
              kind={filters.kind}
              onAgreementChange={setAgreement}
              parties={compared}
              splitCount={split.length}
              togetherCount={together.length}
            />
          )}
          <div className='compare-register'>
            <ToggleButtonGroup
              aria-label={translate('compare.kindsLabel')}
              className='large'
              onSelectionChange={(keys) => {
                const [key] = keys
                const kind = COMPARED_KINDS.find((each) => each === key)
                if (kind !== undefined) {
                  setKind(comparedKindSearchValue(kind))
                }
              }}
              selectedKeys={[filters.kind]}
            >
              {COMPARED_KINDS.map((kind) => (
                <ToggleButton id={kind} key={kind}>
                  {translate(`compare.kinds.${kind}`)}
                  <span className='tab-count'>
                    {listsTexts
                      ? countTextsOfKind({ kind, votes: comparison.votes })
                      : countVotesOfKind({ kind, votes: comparison.votes })}
                  </span>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <RecordCard
              className='compare-card'
              heading={listed.heading}
              reference={translate('common.countOf', {
                shown: listed.shown,
                total: listed.total
              })}
            >
              {view !== 'camps' && (
                <label className='compare-split'>
                  <input
                    checked={filters.agreement === 'split'}
                    onChange={(event) =>
                      setAgreement(event.target.checked ? 'split' : 'all')
                    }
                    type='checkbox'
                  />
                  {listed.onlySplit}
                  <span className='tab-count'>{listed.split}</span>
                </label>
              )}
              {listed.shown === 0 ? (
                <p className='compare-empty'>
                  {translate(
                    matching.length === 0
                      ? EMPTY_LIST_KEYS.all
                      : EMPTY_LIST_KEYS[filters.agreement]
                  )}
                </p>
              ) : view === 'ledger' ? (
                <VoteLedger
                  columns={compared}
                  kind={filters.kind}
                  texts={shownTexts}
                />
              ) : view === 'camps' ? (
                <CampList
                  kind={filters.kind}
                  parties={compared}
                  votes={shown}
                />
              ) : (
                <TextList
                  kind={filters.kind}
                  listKey={`${filters.kind} ${filters.agreement} ${filters.query}`}
                  parties={compared}
                  texts={shownTexts}
                />
              )}
              <div className='compare-notes'>
                {listsTexts && filters.kind === 'solemn' && (
                  <p className='record-note'>
                    {translate('compare.texts.grouping')}
                  </p>
                )}
                <p className='record-note'>
                  {translate(`compare.notes.${filters.kind}`)}
                </p>
                <p className='record-note'>{translate('common.nominalOnly')}</p>
              </div>
            </RecordCard>
          </div>
        </>
      )}
    </>
  )
}

const ComparisonOrFailure: React.FC<{ view: ComparedView }> = ({ view }) => {
  const { comparison } = useCompareData()
  const result = use(comparison)

  return result.status === 'failure' ? (
    <DatasetFailure error={result.error} />
  ) : (
    <ComparisonView comparison={result.data} view={view} />
  )
}

export const ComparePage: React.FC = () => {
  const translate = useTranslate()
  const [viewValue, setView] = useSearchValue('view', {
    clears: ['agreement']
  })
  const view = parseComparedView(viewValue)
  const search = useCurrentSearch()

  return (
    <Main className='compare-page'>
      <DocumentTitle>
        {documentTitleFor(translate('compare.title'))}
      </DocumentTitle>
      <PageIntro
        lead={translate(`compare.lead.${view}`)}
        title={translate('compare.title')}
      />
      <ToggleButtonGroup
        aria-label={translate('compare.viewsLabel')}
        className='large'
        onSelectionChange={(keys) => {
          const [key] = keys
          const chosen = COMPARED_VIEWS.find((each) => each === key)
          if (chosen !== undefined) {
            setView(comparedViewSearchValue(chosen))
          }
        }}
        selectedKeys={[view]}
      >
        {COMPARED_VIEWS.map((each) => (
          <ToggleButton id={each} key={each}>
            {translate(`compare.views.${each}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SkeletonSuspense skeleton={<ComparisonSkeleton search={search} />}>
        <ComparisonOrFailure view={view} />
      </SkeletonSuspense>
    </Main>
  )
}
