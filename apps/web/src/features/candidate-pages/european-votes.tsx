import type React from 'react'
import { ViewTransition } from 'react'

import { RollCallLine } from '@/features/scrutins/roll-call-line'
import { EUROPEAN_PARLIAMENT_NOTICE_URL } from '@/features/sources/official-urls'
import { useSearchValue } from '@/infrastructure/router/navigation'
import { FilterBar } from '@/presentation/components/filter-bar'
import { ProgressiveList } from '@/presentation/components/progressive-list'
import { RecordCard } from '@/presentation/components/record-card'
import { SearchField } from '@/presentation/components/ui/search-field'
import { Select, SelectItem } from '@/presentation/components/ui/select'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import {
  type EuropeanSeat,
  filterRollCallBallots,
  rollCallFiltersOf
} from './candidate-seats'
import { ReadingNotes } from './reading-notes'

const LINES_PER_PAGE = 25

/** A candidate's roll-call votes in one term of the European Parliament. */
export const EuropeanVotes: React.FC<{ seat: EuropeanSeat }> = ({ seat }) => {
  const translate = useTranslate()
  const [ballotValue, setBallot] = useSearchValue('ballot')
  const [query, setQuery] = useSearchValue('query')
  const ballotFilters = rollCallFiltersOf(seat)
  const filters = {
    ballot: ballotFilters.find((filter) => filter === ballotValue) ?? 'all',
    query: query ?? ''
  }
  const shown = filterRollCallBallots({ filters, seat })

  return (
    <RecordCard
      heading={translate('deputy.votes.title')}
      reference={translate('candidate.votes.count', { count: shown.length })}
    >
      <p className='record-note'>{translate('candidate.votes.recordedOnly')}</p>
      <ReadingNotes>
        <li>{translate('candidate.notes.rollCallOnly')}</li>
        <li>{translate('candidate.notes.labels')}</li>
        <li>
          {translate(
            seat.hasCorrections
              ? 'candidate.notes.corrections'
              : 'candidate.notes.noCorrections'
          )}
        </li>
        <li>{translate('candidate.notes.europeanLinks')}</li>
      </ReadingNotes>
      <FilterBar legend={translate('deputy.votes.filtersLegend')}>
        <SearchField
          label={translate('scrutins.search')}
          onChange={setQuery}
          value={filters.query}
        />
        <Select
          label={translate('deputy.votes.ballotFilter')}
          onChange={(key) => {
            setBallot(key === 'all' || typeof key !== 'string' ? null : key)
          }}
          value={filters.ballot}
        >
          {ballotFilters.map((ballotFilter) => (
            <SelectItem id={ballotFilter} key={ballotFilter}>
              {translate(`candidate.votes.rollCallBallots.${ballotFilter}`)}
            </SelectItem>
          ))}
        </Select>
      </FilterBar>
      <ViewTransition
        default='none'
        enter='fade-reveal'
        exit='fade-leave'
        key={filters.ballot}
      >
        {shown.length === 0 ? (
          <p className='record-note'>{translate('candidate.votes.empty')}</p>
        ) : (
          <ProgressiveList
            items={shown}
            key={filters.query}
            keyOf={(ballot) => `${ballot.date}-${ballot.number}`}
            pageSize={LINES_PER_PAGE}
            renderItem={(ballot) => (
              <RollCallLine ballot={ballot} term={seat.term} />
            )}
          />
        )}
      </ViewTransition>
      <p className='record-note'>
        <RichText
          parts={translate.rich('candidate.source.europeanParliament', {
            notice: (children) => (
              <TextLink
                href={EUROPEAN_PARLIAMENT_NOTICE_URL}
                key='notice'
                target='_blank'
              >
                {children}
              </TextLink>
            )
          })}
        />
      </p>
    </RecordCard>
  )
}
