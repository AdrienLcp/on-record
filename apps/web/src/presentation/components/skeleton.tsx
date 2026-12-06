import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'
import { Suspense, ViewTransition } from 'react'

import { RecordCard } from '@/presentation/components/record-card'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './skeleton.sass'

/** Keys for blocks that stand for nothing in particular and never reorder. */
const keysOf = (count: number): string[] =>
  Array.from({ length: count }, (_, index) => `bone-${index}`)

type SkeletonProps = {
  /** The pieces of the screen to come, laid out where the screen lays them. */
  children: React.ReactNode
}

/**
 * The picture of a wait: what is coming, drawn as blocks where it will stand,
 * out of the accessibility tree and out of reach of focus. It fades in after a
 * beat, and fades out as the content takes its place. A view transition only
 * leaves from the top of what is removed, so it wraps the skeleton's box.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ children }) => {
  const translate = useTranslate()

  return (
    <>
      <ViewTransition default='none' exit='fade-leave'>
        <div aria-hidden='true' className='skeleton' inert>
          {children}
        </div>
      </ViewTransition>
      <WaitingStatus label={translate('common.loading')} />
    </>
  )
}

type SkeletonSuspenseProps = {
  children: React.ReactNode
  /** The region's skeleton, shown while its data downloads. */
  skeleton: React.ReactNode
}

/** A region that waits on its data behind its skeleton, and fades in over it. */
export const SkeletonSuspense: React.FC<SkeletonSuspenseProps> = ({
  children,
  skeleton
}) => (
  <Suspense fallback={<Skeleton>{skeleton}</Skeleton>}>
    <ViewTransition default='none' enter='fade-reveal'>
      {children}
    </ViewTransition>
  </Suspense>
)

type TextBonesProps = {
  /** How many lines of text the block stands for (default: `1`). */
  lines?: number
}

/** Lines of text still to come, set in the type of whatever holds them. */
export const TextBones: React.FC<TextBonesProps> = ({ lines = 1 }) =>
  keysOf(lines).map((key) => <span className='text-bone' key={key} />)

type FieldBonesProps = {
  /** The class the real field carries beside `field`, for its width. */
  className?: string
}

/** A labelled field: its label and its box. */
export const FieldBones: React.FC<FieldBonesProps> = ({ className }) => (
  <div className={className === undefined ? 'field' : `field ${className}`}>
    <span className='field-label'>
      <TextBones />
    </span>
    <span className='control-bone' />
  </div>
)

type TabBonesProps = {
  /** The classes the real tab row carries beside `divider-tabs`, such as `large`. */
  className?: string
  count: number
}

/** A row of divider tabs over their rule. */
export const TabBones: React.FC<TabBonesProps> = ({ className, count }) => (
  <div
    className={
      className === undefined ? 'divider-tabs' : `divider-tabs ${className}`
    }
  >
    {keysOf(count).map((key) => (
      <span className='tab-bone' key={key} />
    ))}
  </div>
)

type ChipBonesProps = {
  /** How many chips the row holds (default: `5`). */
  count?: number
}

/** A labelled row of toggle chips, and the status line under it. */
export const ChipBones: React.FC<ChipBonesProps> = ({ count = 5 }) => (
  <div className='chip-bones'>
    <span className='chip-bones-label'>
      <TextBones />
    </span>
    <span className='chip-bones-row'>
      {keysOf(count).map((key) => (
        <span className='control-bone' key={key} />
      ))}
    </span>
    <span className='chip-bones-status'>
      <TextBones />
    </span>
  </div>
)

type RuledBonesProps = {
  /** How many lines of text each entry holds (default: `2`). */
  entryLines?: number
  /** How many entries the list shows. */
  entries: number
}

/** A ruled list whose entries are still to come. */
export const RuledBones: React.FC<RuledBonesProps> = ({
  entries,
  entryLines = 2
}) => (
  <ul className='ruled-list'>
    {keysOf(entries).map((key) => (
      <li key={key}>
        <TextBones lines={entryLines} />
      </li>
    ))}
  </ul>
)

type CardBonesProps = {
  children?: React.ReactNode
  className?: string
  /** The card's heading when it is already known, or a block standing in for it. */
  heading?: React.ReactNode
}

/** A record card whose heading or body is still to come. */
export const CardBones: React.FC<CardBonesProps> = ({
  children,
  className,
  heading
}) => (
  <RecordCard className={className} heading={heading ?? <TextBones />}>
    {children ?? <RuledBones entries={4} />}
  </RecordCard>
)
