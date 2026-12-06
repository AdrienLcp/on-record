import type React from 'react'

import { CardBones, TextBones } from '@/presentation/components/skeleton'

/** A question or the result, while the comparison downloads. */
export const PathStepSkeleton: React.FC = () => (
  <CardBones>
    <TextBones lines={3} />
    <span className='control-bone' />
    <span className='control-bone' />
    <span className='control-bone' />
  </CardBones>
)
