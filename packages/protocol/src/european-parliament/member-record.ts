import { z } from 'zod'

import { periodSchema } from '../period'

/**
 * A member's public number at the European Parliament, the one of
 * `europarl.europa.eu/meps/<id>`.
 */
export const europeanParliamentMemberIdSchema = z.string().regex(/^\d+$/)

/** How a member is recorded on a roll-call vote: nothing else is published. */
export const rollCallPositionSchema = z.enum(['for', 'against', 'abstention'])

/**
 * One member's line on one roll-call vote. A vote the member has no line on
 * is not an absence: most votes are taken by show of hands and name nobody.
 */
export const rollCallBallotSchema = z.object({
  /**
   * The position the member declared after the vote, when the Parliament
   * publishes it. It never changes the vote's result.
   */
  correction: rollCallPositionSchema.nullable(),
  date: z.iso.date(),
  /**
   * The vote's rank in the roll-call list of its sitting day, the number it
   * bears in the Parliament's document for that day.
   */
  number: z.number().int().positive(),
  position: rollCallPositionSchema,
  /** French title of the text voted on, when the Parliament's vote results name it. */
  subject: z.string().min(1).nullable(),
  /** The vote's own label, as the Parliament words it. */
  title: z.string().min(1),
  /** English for the few sittings whose votes the Parliament did not label in French. */
  titleLanguage: z.enum(['fr', 'en'])
})

/** A parliamentary term the member sat in. */
export const europeanParliamentSeatSchema = z.object({
  /** Seat periods in this term, oldest first. */
  mandates: z.array(periodSchema).min(1),
  term: z.number().int().positive()
})

/** What one member's record holds for one parliamentary term. */
export const europeanParliamentTermSchema = europeanParliamentSeatSchema.extend(
  {
    /** Newest vote first. */
    ballots: z.array(rollCallBallotSchema),
    /**
     * False for the terms before July 2019, whose roll-call files do not say
     * which member corrected a vote: `correction` is then always `null`.
     */
    hasCorrections: z.boolean()
  }
)

/**
 * A member's own roll-call votes at the European Parliament, oldest term
 * first.
 */
export const europeanParliamentRecordSchema = z.object({
  memberId: europeanParliamentMemberIdSchema,
  terms: z.array(europeanParliamentTermSchema),
  /**
   * The terms the member sat in before July 2009, oldest first: their
   * roll-call votes are published as PDF only and are not read.
   */
  termsNotRead: z.array(europeanParliamentSeatSchema)
})

export type EuropeanParliamentMemberId = z.infer<
  typeof europeanParliamentMemberIdSchema
>
export type EuropeanParliamentRecord = z.infer<
  typeof europeanParliamentRecordSchema
>
export type EuropeanParliamentSeat = z.infer<
  typeof europeanParliamentSeatSchema
>
export type EuropeanParliamentTerm = z.infer<
  typeof europeanParliamentTermSchema
>
export type RollCallBallot = z.infer<typeof rollCallBallotSchema>
export type RollCallPosition = z.infer<typeof rollCallPositionSchema>
