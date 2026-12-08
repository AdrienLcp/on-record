import type React from 'react'

import { BallotMark } from '@/features/scrutins/ballot-mark'
import { KIND_FILTERS } from '@/features/scrutins/scrutin-search'
import { paths } from '@/infrastructure/router/navigation'
import { BackLink } from '@/presentation/components/back-link'
import { FilterBar } from '@/presentation/components/filter-bar'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  InlineBone,
  LoadingWords,
  Skeleton,
  TabBones,
  TextBones
} from '@/presentation/components/skeleton'
import { ArrivingTitle } from '@/presentation/components/travelling-name'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { CAST_POSITIONS } from './group-votes'

import './group-page.sass'
import './group-positions.sass'
import './group-vote-list.sass'

/**
 * The positions and the votes, while the group's vote lines download: each
 * figure as a group with votes shows it, the list in words, since a filter
 * may empty it.
 */
export const GroupRecordSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <CardBones
        className='group-positions'
        heading={translate('group.positions.title')}
      >
        <div className='position-figures'>
          <section className='position-figure'>
            <h3 className='position-figure-title'>
              {translate('group.positions.solemn.title')}
            </h3>
            <p className='position-figure-lead'>
              <TextBones lines={2} />
            </p>
            <span className='bar-bone' />
            <ul className='position-counts'>
              {CAST_POSITIONS.map((position) => (
                <li className='position-count' key={position}>
                  <BallotMark position={position} />
                  <InlineBone size='short' />
                </li>
              ))}
            </ul>
          </section>
          <section className='position-figure'>
            <h3 className='position-figure-title'>
              {translate('group.positions.censure.title')}
            </h3>
            <p className='position-figure-value'>
              <InlineBone size='short' />
            </p>
            <p className='position-figure-lead'>
              {translate('group.positions.censure.lead')} <InlineBone />
            </p>
            <p className='record-note'>
              {translate('group.positions.censure.context')}
            </p>
          </section>
        </div>
        <p className='record-note'>{translate('group.positions.context')}</p>
        <p className='record-note'>{translate('common.nominalOnly')}</p>
      </CardBones>
      <div className='group-vote-list'>
        <CardBones heading={translate('group.votes.title')}>
          <FilterBar legend={translate('group.votes.filtersLegend')}>
            <TabBones
              className='kind-tabs'
              labels={KIND_FILTERS.map((kind) =>
                translate(`scrutins.kindTabs.${kind}`)
              )}
            />
            <FieldBones label={translate('group.votes.positionFilter')} />
          </FilterBar>
          <LoadingWords />
        </CardBones>
      </div>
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
        title={<ArrivingTitle fallback={<TextBones />} />}
      >
        <div className='group-facts'>
          <span>
            <InlineBone size='short' />
          </span>
          <span>
            <InlineBone size='phrase' />
          </span>
          <span>
            <InlineBone />
          </span>
        </div>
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
