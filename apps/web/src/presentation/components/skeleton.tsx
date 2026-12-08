import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'
import { Suspense, ViewTransition } from 'react'

import { RecordCard } from '@/presentation/components/record-card'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './skeleton.sass'
import './ui/field.sass'
import './ui/toggle-button-group.sass'
import './ui/toggle-chip-group.sass'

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

/** A region that waits on its data behind its skeleton, and fades in once it has faded out. */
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

type InlineBoneProps = {
  /** How much is still to come: a short code, a word or two, or a phrase (default: `words`). */
  size?: 'short' | 'words' | 'phrase'
}

/** A few words still to come, inline: within known text, or as one fact of a row of them. */
export const InlineBone: React.FC<InlineBoneProps> = ({ size = 'words' }) => (
  <span className={`inline-bone ${size}`} />
)

type FieldBonesProps = {
  /** The class the real field carries beside `field`, for its width. */
  className?: string
  /** The field's label, known before any data; a block stands in for it when left out. */
  label?: string
}

/** A labelled field: its label and its box. */
export const FieldBones: React.FC<FieldBonesProps> = ({ className, label }) => (
  <div className={className === undefined ? 'field' : `field ${className}`}>
    <span className='field-label'>{label ?? <TextBones />}</span>
    <span className='control-bone' />
  </div>
)

type TabBonesProps = {
  /** The classes the real tab row carries beside `divider-tabs`, such as `large`. */
  className?: string
  /** The tabs' own labels, known before any data: each bone takes its tab's width. */
  labels: readonly string[]
}

/** A row of divider tabs over their rule, each as wide as its label makes it. */
export const TabBones: React.FC<TabBonesProps> = ({ className, labels }) => (
  <div
    className={
      className === undefined ? 'divider-tabs' : `divider-tabs ${className}`
    }
  >
    {labels.map((label) => (
      <span className='tab-bone' key={label}>
        {label}
      </span>
    ))}
  </div>
)

type ChipBoneProps = {
  /** What the real chip holds, its label known before any data: kept for its width, hidden. */
  children: React.ReactNode
  /** The class the real chip carries beside `toggle-chip`, such as `others-chip`. */
  className?: string
}

/** A toggle chip still to come, as wide as what it holds makes it. */
export const ChipBone: React.FC<ChipBoneProps> = ({ children, className }) => (
  <span
    className={className === undefined ? 'chip-bone' : `chip-bone ${className}`}
  >
    {children}
  </span>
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

/**
 * The wait in words, in muted ink where content of a shape not known yet will
 * stand: a list that may hold one line or none gets no rows to promise.
 */
export const LoadingWords: React.FC = () => {
  const translate = useTranslate()

  return <p className='loading-words'>{translate('common.loading')}</p>
}

type CardBonesProps = {
  children?: React.ReactNode
  className?: string
  /** The card's heading when it is already known, or a block standing in for it. */
  heading?: React.ReactNode
}

/** A record card whose heading or body is still to come; its body said in words unless given. */
export const CardBones: React.FC<CardBonesProps> = ({
  children,
  className,
  heading
}) => (
  <RecordCard className={className} heading={heading ?? <TextBones />}>
    {children ?? <LoadingWords />}
  </RecordCard>
)
