import { z } from 'zod'

import { periodSchema } from '../period'
import { scrutinKindSchema } from '../votes/scrutin-kind'
import { scrutinOutcomeSchema } from '../votes/scrutin-outcome'
import { recordedBallotSchema } from './deputy-record'
import { groupSchema } from './group'
import { deputyIdSchema, organIdSchema } from './official-ids'

/**
 * One deputy's line on one scrutin of a closed legislature. No scrutin index
 * is published for these, so the line carries the scrutin's own facts; its
 * number is the scrutin's within its legislature.
 */
export const closedLegislatureBallotSchema = recordedBallotSchema.extend({
  date: z.iso.date(),
  /** The group the ballot is listed under. */
  groupId: organIdSchema,
  /**
   * Held in spring 2020, when each group's president cast the votes of all
   * its members: the ballot says nothing of the deputy's presence.
   */
  isVoteByGroupPresidents: z.boolean(),
  kind: scrutinKindSchema,
  outcome: scrutinOutcomeSchema,
  /** Official title, as the Assemblée words it. */
  title: z.string().min(1)
})

/** What one deputy's record holds for one closed legislature. */
export const closedLegislatureSeatSchema = z.object({
  /** Newest scrutin first. */
  ballots: z.array(closedLegislatureBallotSchema),
  /** The groups the ballots are listed under. */
  groups: z.array(groupSchema),
  legislature: z.number().int().positive(),
  /** Seat periods in this legislature, oldest first. */
  mandates: z.array(periodSchema).min(1)
})

/**
 * A deputy's own votes in the legislatures closed before the current one,
 * oldest legislature first.
 */
export const closedLegislatureRecordSchema = z.object({
  deputyId: deputyIdSchema,
  legislatures: z.array(closedLegislatureSeatSchema).min(1)
})

export type ClosedLegislatureBallot = z.infer<
  typeof closedLegislatureBallotSchema
>
export type ClosedLegislatureRecord = z.infer<
  typeof closedLegislatureRecordSchema
>
export type ClosedLegislatureSeat = z.infer<typeof closedLegislatureSeatSchema>
