import type React from 'react'

import { ChipBone, TextBones } from '@/presentation/components/skeleton'
import '@/presentation/components/ui/toggle-chip-group.sass'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { PartySwatch } from './party-swatch'
import { PRESIDENTIAL_RACE } from './presidential-race'

import './party-filter.sass'

/**
 * The race's parties as chips still to come, their names known before the
 * groups: a group's short name, which only the groups carry, keeps its room.
 */
export const RaceChipBones: React.FC = () => {
  const translate = useTranslate()

  return PRESIDENTIAL_RACE.parties.map((party) => (
    <ChipBone key={party.id}>
      <PartySwatch background={null} />
      {translate(`party.names.${party.id}`)}
      {!party.groupBearsItsName && (
        <span className='party-chip-group group-name-bone' />
      )}
    </ChipBone>
  ))
}

/** The party filter while the groups download: its label, its chips and its status line. */
export const PartyFilterSkeleton: React.FC<{
  /** The class the real filter carries beside `party-filter`. */
  className?: string
}> = ({ className }) => {
  const translate = useTranslate()

  return (
    <div
      className={
        className === undefined ? 'party-filter' : `party-filter ${className}`
      }
    >
      <div className='party-filter-row'>
        <span className='party-filter-label'>
          {translate('party.showOnly')}
        </span>
        <span className='toggle-chips'>
          <RaceChipBones />
          <ChipBone className='others-chip'>
            <PartySwatch background={null} />
            {translate('party.others')}
            <span className='party-chip-group group-count-bone' />
          </ChipBone>
        </span>
      </div>
      <p className='party-filter-status'>
        <TextBones />
      </p>
    </div>
  )
}
