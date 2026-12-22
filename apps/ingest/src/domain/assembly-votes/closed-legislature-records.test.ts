import { describe, expect, it } from 'vitest'

import {
  readListedBallots,
  toClosedLegislatureRecords
} from '@/domain/assembly-votes/closed-legislature-records.ts'
import type { ClosedLegislature } from '@/domain/assembly-votes/closed-legislatures.ts'
import { validateJsonArchive } from '@/infrastructure/raw-file-validators.ts'

const CANDIDATE = 'PA2150'
const COLLEAGUE = 'PA720000'
const GROUP = 'PO730958'

const fifteenth: ClosedLegislature = {
  groupPresidentVotes: { first: 2733, last: 2762 },
  number: 15,
  source: {
    id: 'assembly-scrutins-15',
    url: 'https://example.org/Scrutins_XV.json.zip',
    validate: validateJsonArchive
  }
}

const voteCount = { abstentions: '0', contre: '1', nonVotants: '1', pour: '2' }

/** A scrutin file as the 15th and 16th legislatures write it. */
const scrutinFile = (number: number) => ({
  path: `json/VTANR5L15V${number}.json`,
  text: JSON.stringify({
    scrutin: {
      dateScrutin: '2020-03-19',
      demandeur: { texte: null },
      miseAuPoint: null,
      numero: String(number),
      objet: { libelle: 'the bill', referenceLegislative: null },
      seanceRef: 'RUANR5L15S2020IDS22836',
      sort: { code: 'adopté' },
      syntheseVote: { decompte: voteCount },
      titre: 'the whole of the bill',
      typeVote: { codeTypeVote: 'SPS' },
      ventilationVotes: {
        organe: {
          groupes: {
            groupe: [
              {
                nombreMembresGroupe: '17',
                organeRef: GROUP,
                vote: {
                  decompteNominatif: {
                    abstentions: null,
                    contres: {
                      votant: { acteurRef: CANDIDATE, parDelegation: 'true' }
                    },
                    nonVotants: {
                      votant: {
                        acteurRef: 'PA720001',
                        causePositionVote: 'PSE'
                      }
                    },
                    pours: {
                      votant: [
                        { acteurRef: COLLEAGUE, parDelegation: 'false' },
                        { acteurRef: 'PA720002', parDelegation: 'false' }
                      ]
                    }
                  },
                  decompteVoix: voteCount,
                  positionMajoritaire: 'pour'
                }
              }
            ]
          }
        }
      }
    }
  })
})

const listedBallotsOf = (file: { path: string; text: string }) => {
  const listed = readListedBallots({
    deputyIds: new Set([CANDIDATE]),
    file,
    legislature: fifteenth
  })
  if (listed.status === 'failure') throw new Error(listed.error.code)
  return listed.data
}

describe('readListedBallots', () => {
  it('[closed-legislatures] reads a file with no legislative file, no mise au point and a non-voter without delegation', () => {
    expect(listedBallotsOf(scrutinFile(2732))).toEqual([
      {
        ballot: {
          byDelegation: true,
          correction: null,
          date: '2020-03-19',
          groupId: GROUP,
          groupPosition: 'for',
          isVoteByGroupPresidents: false,
          kind: 'solemn',
          outcome: 'adopted',
          position: 'against',
          scrutin: 2732,
          title: 'the whole of the bill'
        },
        deputyId: CANDIDATE
      }
    ])
  })

  it('[closed-legislatures] marks the scrutins of spring 2020 as votes by group presidents, both ends included', () => {
    const isMarked = (number: number) =>
      listedBallotsOf(scrutinFile(number))[0]?.ballot.isVoteByGroupPresidents

    expect([2732, 2733, 2762, 2763].map(isMarked)).toEqual([
      false,
      true,
      true,
      false
    ])
  })

  it('[closed-legislatures] reads nothing from the Congress vote', () => {
    const congressVote = { path: 'json/VTCGR5L16V1.json', text: 'not read' }

    expect(listedBallotsOf(congressVote)).toEqual([])
  })
})

const seatMandate = (legislature: string, from: string, to: string) => ({
  dateDebut: from,
  dateFin: to,
  election: {
    lieu: {
      departement: 'Bouches-du-Rhône',
      numCirco: '4',
      numDepartement: '13'
    }
  },
  legislature,
  mandature: { datePriseFonction: from },
  typeOrgane: 'ASSEMBLEE'
})

const actorFile = (deputyId: string, mandates: unknown[]) => ({
  path: `json/acteur/${deputyId}.json`,
  text: JSON.stringify({
    acteur: {
      etatCivil: {
        ident: { civ: 'M.', nom: 'Doe', prenom: 'John' },
        infoNaissance: { dateNais: '1951-08-19' }
      },
      mandats: { mandat: mandates },
      profession: { libelleCourant: null },
      uid: { '#text': deputyId },
      uri_hatvp: null
    }
  })
})

const groupFile = (groupId: string, legislature: string) => ({
  path: `json/organe/${groupId}.json`,
  text: JSON.stringify({
    organe: {
      codeType: 'GP',
      couleurAssociee: null,
      legislature,
      libelle: 'La France insoumise',
      libelleAbrege: 'FI',
      uid: groupId,
      viMoDe: { dateDebut: '2017-06-27', dateFin: '2022-06-21' }
    }
  })
})

const history = [
  actorFile(CANDIDATE, [
    seatMandate('15', '2017-06-21', '2022-06-21'),
    seatMandate('14', '2012-06-20', '2017-06-20')
  ]),
  groupFile(GROUP, '15'),
  groupFile('PO800000', '16')
]

const sixteenth: ClosedLegislature = { ...fifteenth, number: 16 }

describe('toClosedLegislatureRecords', () => {
  it('[closed-legislatures] gives a deputy the legislatures they sat in, each with its seat, its ballots newest first and the groups they are listed under', () => {
    const records = toClosedLegislatureRecords({
      deputyIds: [CANDIDATE],
      history,
      legislatures: [
        { ballots: [], legislature: sixteenth },
        {
          ballots: [
            ...listedBallotsOf(scrutinFile(4)),
            ...listedBallotsOf(scrutinFile(12))
          ],
          legislature: fifteenth
        }
      ]
    })

    expect(records.status).toBe('success')
    if (records.status === 'failure') return
    const [record] = records.data
    expect(record?.deputyId).toBe(CANDIDATE)
    expect(record?.legislatures).toHaveLength(1)
    const [seat] = record?.legislatures ?? []
    expect(seat?.legislature).toBe(15)
    expect(seat?.mandates).toEqual([{ from: '2017-06-21', to: '2022-06-21' }])
    expect(seat?.ballots.map((ballot) => ballot.scrutin)).toEqual([12, 4])
    expect(seat?.groups.map((group) => group.id)).toEqual([GROUP])
  })

  it('[closed-legislatures] refuses a ballot in a legislature the deputy held no seat in', () => {
    const records = toClosedLegislatureRecords({
      deputyIds: [CANDIDATE],
      history,
      legislatures: [
        { ballots: listedBallotsOf(scrutinFile(4)), legislature: sixteenth }
      ]
    })

    expect(records).toEqual({
      error: { code: 'missing_seat', deputyId: CANDIDATE },
      status: 'failure'
    })
  })

  it('[closed-legislatures] refuses a listed deputy who sat in no closed legislature', () => {
    const records = toClosedLegislatureRecords({
      deputyIds: [COLLEAGUE],
      history,
      legislatures: [{ ballots: [], legislature: fifteenth }]
    })

    expect(records).toEqual({
      error: { code: 'missing_seat', deputyId: COLLEAGUE },
      status: 'failure'
    })
  })
})
