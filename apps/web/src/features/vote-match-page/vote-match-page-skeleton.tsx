import type React from 'react'

import { PrinciplesList } from '@/features/principles/principles-list'
import { parseAnswers } from '@/features/vote-match/vote-match'
import { VoteMatchDisclosure } from '@/features/vote-match/vote-match-disclosure'
import { VoteMatchIntro } from '@/features/vote-match/vote-match-intro'
import { PathStepSkeleton } from '@/features/vote-match/vote-match-path-skeleton'
import { VOTE_MATCH_SELECTION } from '@/features/vote-match/vote-match-selection'
import { parseStep } from '@/features/vote-match/vote-match-step-search-value'
import { paths, searchParamNames } from '@/infrastructure/router/navigation'
import type { PageSkeletonProps } from '@/infrastructure/router/page-skeletons'
import { PageIntro } from '@/presentation/components/page-intro'
import {
  CardBones,
  FieldBones,
  InlineBone,
  Skeleton,
  TextBones
} from '@/presentation/components/skeleton'
import { Button } from '@/presentation/components/ui/button'
import { TextLink } from '@/presentation/components/ui/text-link'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import '@/features/scrutins/scrutin-register-line.sass'
import '@/features/scrutins/scrutin-title-detail.sass'
import '@/features/vote-match/vote-match-path.sass'
import './deputy-search-form.sass'
import './vote-match-page.sass'

/** How many of the latest solemn votes and censure motions the page lists. */
export const LATEST_COUNT = 5

const LATEST_KEYS = Array.from(
  { length: LATEST_COUNT },
  (_, index) => `latest-${index}`
)

/** The latest votes while the highlights download: always as many, each a register line. */
export const LatestMajorVotesSkeleton: React.FC = () => (
  <ol className='ruled-list'>
    {LATEST_KEYS.map((key) => (
      <li key={key}>
        <article className='scrutin-line'>
          <p className='scrutin-line-reference'>
            <span>
              <InlineBone />
            </span>
            <span>
              <InlineBone size='short' />
            </span>
          </p>
          <h3 className='scrutin-line-title'>
            <TextBones lines={2} />
          </h3>
          <span className='scrutin-title-detail'>
            <span>
              <InlineBone size='phrase' />
            </span>
          </span>
          <div className='scrutin-line-result'>
            <span>
              <InlineBone size='phrase' />
            </span>
          </div>
        </article>
      </li>
    ))}
  </ol>
)

/** Does nothing: a skeleton's presses are drawn, never pressed. */
const pressNothing = (): void => undefined

/**
 * The vote match page while its chunk downloads, on the step its address
 * asks for: the way in stands as it is, a question is drawn, the result as
 * far as the address tells it, and the latest votes are drawn as their five lines.
 */
export const VoteMatchPageSkeleton: React.FC<PageSkeletonProps> = ({
  search
}) => {
  const translate = useTranslate()
  const step = parseStep({
    questionCount: VOTE_MATCH_SELECTION.entries.length,
    value: search.get(searchParamNames.step)
  })
  const isIntro = step.kind === 'intro'

  return (
    <div className='vote-match-page'>
      <Skeleton>
        <div className='vote-match-path'>
          <PageIntro
            lead={isIntro ? translate('voteMatch.lead') : undefined}
            title={translate('voteMatchPage.title')}
          >
            {isIntro && (
              <VoteMatchIntro
                count={VOTE_MATCH_SELECTION.entries.length}
                onStart={pressNothing}
              />
            )}
          </PageIntro>
          {!isIntro && (
            <>
              <PathStepSkeleton
                answers={parseAnswers(search.get(searchParamNames.answers))}
                step={step}
              />
              <VoteMatchDisclosure />
            </>
          )}
        </div>
        <div className='vote-match-columns'>
          <CardBones
            className='find-my-deputy-card'
            heading={translate('findMyDeputy.title')}
          >
            <p className='record-note'>{translate('findMyDeputy.homeLead')}</p>
            <FieldBones label={translate('communes.label')} />
            <div className='deputy-search-form'>
              <FieldBones
                className='deputy-search-field'
                label={translate('voteMatchPage.search.label')}
              />
              <Button className='primary' isDisabled>
                {translate('voteMatchPage.search.submit')}
              </Button>
            </div>
          </CardBones>
          <CardBones
            className='latest-votes'
            heading={translate('voteMatchPage.latest.title')}
          >
            <p className='record-note'>
              {translate('voteMatchPage.latest.lead')}
            </p>
            <LatestMajorVotesSkeleton />
            <p className='record-note'>{translate('common.nominalOnly')}</p>
            <TextLink href={paths.scrutins}>
              {translate('voteMatchPage.allScrutins')}
            </TextLink>
          </CardBones>
          <CardBones
            className='how-to-read'
            heading={translate('voteMatchPage.principlesTitle')}
          >
            <PrinciplesList />
            <TextLink href={paths.method}>
              {translate('voteMatchPage.method')}
            </TextLink>
          </CardBones>
        </div>
      </Skeleton>
    </div>
  )
}
