import type React from 'react'

import { BallotMark } from '@/features/scrutins/ballot-mark'
import { RecordCard } from '@/presentation/components/record-card'
import {
  ChipBone,
  InlineBone,
  LoadingWords,
  TextBones
} from '@/presentation/components/skeleton'
import { Button } from '@/presentation/components/ui/button'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import {
  isCounted,
  MATCH_ANSWERS,
  type MatchAnswers,
  type MatchStep
} from './vote-match'
import { VoteMatchEmptyResult } from './vote-match-empty-result'
import { VOTE_MATCH_SELECTION } from './vote-match-selection'

import '@/features/scrutins/scrutin-title-detail.sass'
import './vote-match-question.sass'

const QUESTION_COUNT = VOTE_MATCH_SELECTION.entries.length

/** Does nothing: a skeleton's presses are drawn, never pressed. */
const pressNothing = (): void => undefined

/**
 * A question while the comparison downloads: its progress, topic, summary,
 * number, answers and steps are known from the selection; only the vote's
 * title, detail and date are drawn as blocks.
 */
const QuestionSkeleton: React.FC<{ index: number }> = ({ index }) => {
  const translate = useTranslate()
  const entry = VOTE_MATCH_SELECTION.entries[index]

  return (
    <div className='vote-match-question'>
      <div className='vote-match-progress'>
        <p className='vote-match-progress-label'>
          {translate('voteMatch.progress', {
            count: QUESTION_COUNT,
            position: index + 1
          })}
        </p>
        <Button className='inline-action' isDisabled onPress={pressNothing}>
          {translate('voteMatch.showResultNow')}
        </Button>
        <ol className='vote-match-progress-track'>
          {VOTE_MATCH_SELECTION.entries.map(({ scrutin }, position) => (
            <li
              className={
                position < index
                  ? 'done'
                  : position === index
                    ? 'current'
                    : undefined
              }
              key={scrutin}
            />
          ))}
        </ol>
      </div>
      <RecordCard
        className='vote-match-card'
        heading={<TextBones lines={2} />}
        reference={
          entry === undefined
            ? undefined
            : translate(`voteMatch.topics.${entry.topic}.name`)
        }
      >
        {entry !== undefined && (
          <p className='vote-match-summary'>
            {translate(`voteMatch.topics.${entry.topic}.summary`)}
          </p>
        )}
        <p className='vote-match-detail'>
          <span className='scrutin-title-detail'>
            <span>
              <InlineBone size='phrase' />
            </span>
          </span>
          {entry !== undefined && (
            <span className='vote-match-reference'>
              {translate('scrutin.reference', { number: entry.scrutin })}
              {' · '}
              <InlineBone />
            </span>
          )}
        </p>
        <p className='vote-match-ask'>{translate('voteMatch.question')}</p>
        <span className='toggle-chips vote-match-answers'>
          {MATCH_ANSWERS.map((each) => (
            <ChipBone
              className={each === 'unsure' ? 'unsure' : undefined}
              key={each}
            >
              {each === 'unsure' ? (
                translate('voteMatch.answers.unsure')
              ) : (
                <BallotMark position={each} />
              )}
            </ChipBone>
          ))}
        </span>
        <p className='vote-match-note'>
          {translate('voteMatch.hiddenUntilResult')}
        </p>
      </RecordCard>
      <div className='vote-match-steps'>
        <Button isDisabled onPress={pressNothing}>
          {translate('voteMatch.previous')}
        </Button>
        <Button isDisabled onPress={pressNothing}>
          {translate(
            index + 1 === QUESTION_COUNT
              ? 'voteMatch.showResult'
              : 'voteMatch.next'
          )}
        </Button>
      </div>
    </div>
  )
}

/**
 * A step while the comparison downloads: a question is drawn; the result is
 * drawn empty when no answer in the address counts, and said in words
 * otherwise, since its ranking takes the votes' shape.
 */
export const PathStepSkeleton: React.FC<{
  answers: MatchAnswers
  step: MatchStep
}> = ({ answers, step }) => {
  if (step.kind === 'question') {
    return <QuestionSkeleton index={step.index} />
  }

  const anyCounted = VOTE_MATCH_SELECTION.entries.some(({ scrutin }) =>
    isCounted(answers.get(scrutin))
  )

  return anyCounted ? (
    <LoadingWords />
  ) : (
    <VoteMatchEmptyResult onChangeAnswers={pressNothing} />
  )
}
