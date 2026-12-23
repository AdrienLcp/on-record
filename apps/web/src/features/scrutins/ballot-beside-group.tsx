import type React from 'react'

import type { BallotPosition } from '@on-record/protocol/votes/ballot-position'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { BallotMark } from './ballot-mark'
import { OwnBallotRows, type OwnBallotRowsProps } from './own-ballot-rows'

import './ballot-beside-group.sass'

type BallotBesideGroupProps = OwnBallotRowsProps & {
  /** The member's group of that day, as a label. */
  group: React.ReactNode
  /** `null` when the group had no majority. */
  groupPosition: BallotPosition | null
}

/** One member's recorded vote, their correction, and their group's majority of that day. */
export const BallotBesideGroup: React.FC<BallotBesideGroupProps> = ({
  byDelegation,
  correction,
  group,
  groupPosition,
  isCastByGroupPresident,
  position
}) => {
  const translate = useTranslate()

  return (
    <dl className='ballot-beside-group'>
      <OwnBallotRows
        byDelegation={byDelegation}
        correction={correction}
        isCastByGroupPresident={isCastByGroupPresident}
        position={position}
      />
      <div className='ballot-row'>
        <dt>
          {translate('ballot.groupMajority')} {group}
        </dt>
        <dd>
          {groupPosition === null ? (
            <span className='ballot-aside'>
              {translate('ballot.groupNoMajority')}
            </span>
          ) : (
            <BallotMark position={groupPosition} />
          )}
        </dd>
      </div>
    </dl>
  )
}
