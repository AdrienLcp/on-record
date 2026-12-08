import type React from 'react'

import { paths } from '@/infrastructure/router/navigation'
import { RecordCard } from '@/presentation/components/record-card'
import { Button } from '@/presentation/components/ui/button'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './vote-match-result.sass'

type VoteMatchActionsProps = {
  /** Whether no answer counts yet, which turns the button into a start. */
  isEmpty: boolean
  onChangeAnswers: () => void
}

/** Under the result: back to the answers, or on to the full comparison. */
export const VoteMatchActions: React.FC<VoteMatchActionsProps> = ({
  isEmpty,
  onChangeAnswers
}) => {
  const translate = useTranslate()

  return (
    <div className='vote-match-actions'>
      <Button onPress={onChangeAnswers}>
        {translate(
          isEmpty ? 'voteMatch.empty.action' : 'voteMatch.result.change'
        )}
      </Button>
      <TextLink href={paths.compare}>{translate('voteMatch.compare')}</TextLink>
    </div>
  )
}

/**
 * The result when no answer counts: nothing to set beside the parties' votes.
 * The address alone says it comes, so the skeleton draws it as it is.
 */
export const VoteMatchEmptyResult: React.FC<{
  onChangeAnswers: () => void
}> = ({ onChangeAnswers }) => {
  const translate = useTranslate()

  return (
    <RecordCard
      className='vote-match-result'
      heading={translate('voteMatch.empty.title')}
    >
      <p className='vote-match-empty' data-step-heading tabIndex={-1}>
        {translate('voteMatch.empty.text')}
      </p>
      <VoteMatchActions isEmpty onChangeAnswers={onChangeAnswers} />
    </RecordCard>
  )
}
