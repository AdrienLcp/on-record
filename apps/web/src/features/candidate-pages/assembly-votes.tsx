import type React from 'react'
import { ViewTransition } from 'react'

import type { ClosedLegislatureBallot } from '@on-record/protocol/assembly/closed-legislature-record'

import { GroupLabel } from '@/features/groups/group-label'
import { BallotBesideGroup } from '@/features/scrutins/ballot-beside-group'
import { OwnBallotRows } from '@/features/scrutins/own-ballot-rows'
import { ScrutinRegisterLine } from '@/features/scrutins/scrutin-register-line'
import {
  KIND_FILTERS,
  parseKindFilter
} from '@/features/scrutins/scrutin-search'
import { scrutinTitleOf } from '@/features/scrutins/scrutin-title'
import {
  OPEN_LICENCE_URL,
  officialScrutinUrl
} from '@/features/sources/official-urls'
import {
  candidatePathFor,
  useSearchValue
} from '@/infrastructure/router/navigation'
import { FilterBar } from '@/presentation/components/filter-bar'
import { ProgressiveList } from '@/presentation/components/progressive-list'
import { RecordCard } from '@/presentation/components/record-card'
import { SearchField } from '@/presentation/components/ui/search-field'
import { Select, SelectItem } from '@/presentation/components/ui/select'
import { TextLink } from '@/presentation/components/ui/text-link'
import {
  ToggleButton,
  ToggleButtonGroup
} from '@/presentation/components/ui/toggle-button-group'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import {
  type AssemblySeat,
  assemblyBallotFiltersOf,
  countAssemblyBallots,
  filterAssemblyBallots,
  groupOfBallot,
  seatValueOf
} from './candidate-seats'
import { ReadingNotes } from './reading-notes'

const LINES_PER_PAGE = 25

/** The Congress met during the 16th legislature, and its vote is not in the record. */
const CONGRESS_VOTE_LEGISLATURE = 16

/** Its last public scrutin came four months before it ended. */
const LEGISLATURE_WITHOUT_LAST_MONTHS = 15

type AssemblyLineProps = {
  ballot: ClosedLegislatureBallot
  seat: AssemblySeat
}

/** One scrutin of a closed legislature, which leads to its page on the Assemblée's site. */
const AssemblyLine: React.FC<AssemblyLineProps> = ({ ballot, seat }) => {
  const translate = useTranslate()
  const group = groupOfBallot({ ballot, seat })
  const own = {
    byDelegation: ballot.byDelegation,
    correction: ballot.correction,
    isCastByGroupPresident: ballot.isVoteByGroupPresidents,
    position: ballot.position
  }

  return (
    <ScrutinRegisterLine
      date={ballot.date}
      href={officialScrutinUrl({
        legislature: seat.legislature,
        scrutinNumber: ballot.scrutin
      })}
      kind={ballot.kind}
      outcome={ballot.outcome}
      reference={translate('scrutin.reference', { number: ballot.scrutin })}
      title={scrutinTitleOf(ballot.title)}
    >
      {group === null ? (
        <dl className='ballot-beside-group'>
          <OwnBallotRows {...own} />
        </dl>
      ) : (
        <BallotBesideGroup
          {...own}
          group={<GroupLabel group={group} />}
          groupPosition={ballot.groupPosition}
        />
      )}
    </ScrutinRegisterLine>
  )
}

type AssemblyVotesProps = {
  seat: AssemblySeat
  slug: string
}

const AssemblyNotes: React.FC<AssemblyVotesProps> = ({ seat, slug }) => {
  const translate = useTranslate()
  const delegated = countAssemblyBallots({ filter: 'delegated', seat })
  const castByPresidents = countAssemblyBallots({
    filter: 'byGroupPresidents',
    seat
  })
  const listOf = (ballot: string) => (children: string) => (
    <TextLink
      href={candidatePathFor(slug, { ballot, seat: seatValueOf(seat) })}
      key={ballot}
    >
      {children}
    </TextLink>
  )

  return (
    <ReadingNotes>
      <li>{translate('common.nominalOnly')}</li>
      {delegated > 0 && (
        <li>
          <RichText
            parts={translate.rich('candidate.notes.delegated', {
              count: delegated,
              list: listOf('delegated')
            })}
          />
        </li>
      )}
      {castByPresidents > 0 && (
        <li>
          <RichText
            parts={translate.rich('candidate.notes.byGroupPresidents', {
              count: castByPresidents,
              list: listOf('byGroupPresidents')
            })}
          />
        </li>
      )}
      {seat.legislature === CONGRESS_VOTE_LEGISLATURE && (
        <li>{translate('candidate.notes.congress')}</li>
      )}
      {seat.legislature === LEGISLATURE_WITHOUT_LAST_MONTHS && (
        <li>{translate('candidate.notes.lastScrutin')}</li>
      )}
      <li>{translate('candidate.notes.assemblyLinks')}</li>
    </ReadingNotes>
  )
}

/** A candidate's votes in one closed legislature, beside their group's majority of the day. */
export const AssemblyVotes: React.FC<AssemblyVotesProps> = ({ seat, slug }) => {
  const translate = useTranslate()
  const [kindValue, setKind] = useSearchValue('kind')
  const [ballotValue, setBallot] = useSearchValue('ballot')
  const [query, setQuery] = useSearchValue('query')
  const ballotFilters = assemblyBallotFiltersOf(seat)
  const filters = {
    ballot: ballotFilters.find((filter) => filter === ballotValue) ?? 'all',
    kind: parseKindFilter(kindValue),
    query: query ?? ''
  }
  const shown = filterAssemblyBallots({ filters, seat })
  const chosen = `${filters.kind}-${filters.ballot}`

  return (
    <RecordCard
      heading={translate('deputy.votes.title')}
      reference={translate('candidate.votes.count', { count: shown.length })}
    >
      <p className='record-note'>{translate('candidate.votes.recordedOnly')}</p>
      <AssemblyNotes seat={seat} slug={slug} />
      <FilterBar legend={translate('deputy.votes.filtersLegend')}>
        <SearchField
          label={translate('scrutins.search')}
          onChange={setQuery}
          value={filters.query}
        />
        <ToggleButtonGroup
          aria-label={translate('scrutins.kind')}
          className='kind-tabs'
          onSelectionChange={(keys) => {
            const [kind] = keys
            setKind(kind === 'all' || typeof kind !== 'string' ? null : kind)
          }}
          selectedKeys={[filters.kind]}
        >
          {KIND_FILTERS.map((kind) => (
            <ToggleButton id={kind} key={kind}>
              {translate(`scrutins.kindTabs.${kind}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Select
          label={translate('deputy.votes.ballotFilter')}
          onChange={(key) => {
            setBallot(key === 'all' || typeof key !== 'string' ? null : key)
          }}
          value={filters.ballot}
        >
          {ballotFilters.map((ballotFilter) => (
            <SelectItem id={ballotFilter} key={ballotFilter}>
              {translate(`candidate.votes.assemblyBallots.${ballotFilter}`)}
            </SelectItem>
          ))}
        </Select>
      </FilterBar>
      <ViewTransition
        default='none'
        enter='fade-reveal'
        exit='fade-leave'
        key={chosen}
      >
        {shown.length === 0 ? (
          <p className='record-note'>{translate('candidate.votes.empty')}</p>
        ) : (
          <ProgressiveList
            items={shown}
            key={filters.query}
            keyOf={(ballot) => ballot.scrutin}
            pageSize={LINES_PER_PAGE}
            renderItem={(ballot) => (
              <AssemblyLine ballot={ballot} seat={seat} />
            )}
          />
        )}
      </ViewTransition>
      <p className='record-note'>
        <RichText
          parts={translate.rich('candidate.source.assembly', {
            licence: (children) => (
              <TextLink href={OPEN_LICENCE_URL} key='licence' target='_blank'>
                {children}
              </TextLink>
            )
          })}
        />
      </p>
    </RecordCard>
  )
}
