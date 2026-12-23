import { Result } from '@adrienlcp/result'

import type { EuropeanParliamentSeat } from '@on-record/protocol/european-parliament/member-record'

import {
  candidateOfSlug,
  type RaceCandidate
} from '@/features/parties/presidential-race'
import type { DatasetError } from '@/infrastructure/api/datasets-api'
import { useRouteData } from '@/infrastructure/router/navigation'

import {
  fetchClosedLegislatureRecord,
  fetchEuropeanParliamentRecord
} from './candidate-records-api'
import { type CandidateSeat, candidateSeats } from './candidate-seats'

export type CandidateRecord = {
  /** The latest taken first. */
  seats: CandidateSeat[]
  /** The European terms whose votes are not read. */
  termsNotRead: EuropeanParliamentSeat[]
}

export type CandidateRecordResult = Promise<
  Result<CandidateRecord, DatasetError>
>

const NOTHING_TO_READ = Result.success(null)

const fetchRecord = async ({
  candidate,
  signal
}: {
  candidate: RaceCandidate
  signal: AbortSignal
}): CandidateRecordResult => {
  const { closedLegislaturesId, europeanParliamentId } = candidate
  const [closedLegislatures, europeanParliament] = await Promise.all([
    closedLegislaturesId === null
      ? NOTHING_TO_READ
      : fetchClosedLegislatureRecord({
          deputyId: closedLegislaturesId,
          signal
        }),
    europeanParliamentId === null
      ? NOTHING_TO_READ
      : fetchEuropeanParliamentRecord({
          memberId: europeanParliamentId,
          signal
        })
  ])

  if (closedLegislatures.status === 'failure') {
    return closedLegislatures
  }

  if (europeanParliament.status === 'failure') {
    return europeanParliament
  }

  return Result.success({
    seats: candidateSeats({
      closedLegislatures: closedLegislatures.data,
      europeanParliament: europeanParliament.data
    }),
    termsNotRead: europeanParliament.data?.termsNotRead ?? []
  })
}

/** `null` for an address that names no candidate of the race. */
export const candidateLoader = ({
  signal,
  slug
}: {
  signal: AbortSignal
  slug: string
}) => {
  const candidate = candidateOfSlug(slug)

  return candidate === null
    ? null
    : { candidate, record: fetchRecord({ candidate, signal }) }
}

export const useCandidateData = () => useRouteData<typeof candidateLoader>()
