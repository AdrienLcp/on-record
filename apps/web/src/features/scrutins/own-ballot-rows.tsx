import type React from 'react'

import type { BallotPosition } from '@on-record/protocol/votes/ballot-position'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { BallotMark } from './ballot-mark'

import './ballot-beside-group.sass'

export type OwnBallotRowsProps = {
  byDelegation: boolean
  /** The position declared after the vote, if any. */
  correction: BallotPosition | null
  /** The group's president voted for all its members, as in spring 2020 (default: `false`). */
  isCastByGroupPresident?: boolean
  position: BallotPosition
}

/** One member's recorded vote and their correction, as rows of a `ballot-beside-group` list. */
export const OwnBallotRows: React.FC<OwnBallotRowsProps> = ({
  byDelegation,
  correction,
  isCastByGroupPresident = false,
  position
}) => {
  const translate = useTranslate()

  return (
    <>
      <div className='ballot-row'>
        <dt>{translate('ballot.ownVote')}</dt>
        <dd>
          <BallotMark position={position} />
          {byDelegation && (
            <span className='ballot-aside'>
              {translate('ballot.byDelegation')}
            </span>
          )}
          {isCastByGroupPresident && (
            <span className='ballot-aside'>
              {translate('ballot.byGroupPresident')}
            </span>
          )}
        </dd>
      </div>
      {correction !== null && (
        <div className='ballot-row correction'>
          <dt className='correction-flag'>
            {translate('ballot.correction', { intended: correction })}
          </dt>
          <dd>
            <BallotMark position={correction} withLabel={false} />
          </dd>
        </div>
      )}
    </>
  )
}
