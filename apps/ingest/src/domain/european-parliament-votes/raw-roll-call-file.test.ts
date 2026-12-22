import { describe, expect, it } from 'vitest'

import {
  isRollCallFileList,
  readRollCallFile
} from '@/domain/european-parliament-votes/raw-roll-call-file.ts'
import { readXml } from '@/infrastructure/xml-reader.ts'

const DAY = '2010-10-20'
const candidate = { familyName: 'Le Pen', id: '28210', rollCallFileId: '5332' }

/** A file as the 7th term writes it: members under `PoliticalGroup.Member.Name`. */
const earlyFile = (votes: string) =>
  `<PV.RollCallVoteResults Sitting.Date="${DAY}">${votes}</PV.RollCallVoteResults>`

const earlyVote = (sides: string) =>
  `<RollCallVote.Result Date="2010-20-10 12:15:10" Identifier="15048">
    <RollCallVote.Description.Text>Rapport Gr&#228;&#223;le <a href="#doc">A7-0263/2010</a> - R&#233;solution</RollCallVote.Description.Text>
    ${sides}
  </RollCallVote.Result>`

const votedAgainst = (name: string) =>
  `<Result.For Number="1"><Result.PoliticalGroup.List Identifier="ALDE"><PoliticalGroup.Member.Name MepId="5366">Alvaro</PoliticalGroup.Member.Name></Result.PoliticalGroup.List></Result.For>
   <Result.Against Number="1"><Result.PoliticalGroup.List Identifier="NI"><PoliticalGroup.Member.Name MepId="5332">${name}</PoliticalGroup.Member.Name></Result.PoliticalGroup.List></Result.Against>`

const read = (text: string, day = DAY) => {
  const document = readXml({
    isList: isRollCallFileList,
    keepAttributes: true,
    path: 'roll-calls.xml',
    text
  })
  if (document.status === 'failure') return document
  return readRollCallFile({
    day,
    document: document.data,
    members: [candidate],
    path: 'roll-calls.xml',
    text
  })
}

describe('readRollCallFile', () => {
  it('[european-parliament] reads a listed member by the file’s own number, the label in its written order', () => {
    expect(read(earlyFile(earlyVote(votedAgainst('Le Pen Marine'))))).toEqual({
      data: [
        {
          date: DAY,
          lines: [{ correction: null, memberId: '28210', position: 'against' }],
          number: 1,
          title: 'Rapport Gräßle A7-0263/2010 - Résolution',
          titleLanguage: 'fr',
          voteResultIds: []
        }
      ],
      status: 'success'
    })
  })

  it('[european-parliament] refuses a listed number printed beside another family name', () => {
    const votes = read(earlyFile(earlyVote(votedAgainst('Dupont'))))
    expect(votes.status === 'failure' && votes.error.code).toBe(
      'invalid_raw_file'
    )
  })

  it('[european-parliament] reads the files written from June 2017 on, and drops the time from the label', () => {
    const votes = read(
      earlyFile(
        `<RollCallVote.Result Date="${DAY}" Number="1.">
          <RollCallVote.Description.Text><a href="#doc">B8-0676/2017</a> - R&#233;solution 13/12/2017 13:06:38.000</RollCallVote.Description.Text>
          <Result.For Number="1"><Result.PoliticalGroup.List Identifier="NI"><Member.Name MepId="5332">Le Pen Marine</Member.Name></Result.PoliticalGroup.List></Result.For>
          <CorrectionResult.Titles><CorrectionResult.For><Member.Name>Somebody Else</Member.Name></CorrectionResult.For></CorrectionResult.Titles>
        </RollCallVote.Result>`
      )
    )
    expect(votes.status === 'success' && votes.data[0]).toMatchObject({
      lines: [{ correction: null, memberId: '28210', position: 'for' }],
      title: 'B8-0676/2017 - Résolution'
    })
  })

  it('[european-parliament] refuses a vote the file numbers otherwise than its rank', () => {
    const votes = read(
      earlyFile(
        `<RollCallVote.Result Date="${DAY}" Number="7."><RollCallVote.Description.Text>the bill</RollCallVote.Description.Text></RollCallVote.Result>`
      )
    )
    expect(votes.status).toBe('failure')
  })

  it('[european-parliament] gives no line on a secret ballot, which still takes its rank', () => {
    const votes = read(
      earlyFile(
        `<RollCallVote.Result Date="${DAY}" Identifier="1"><RollCallVote.Description.Text>Nomination</RollCallVote.Description.Text>
          <Result.Secret Number=""><Result.PoliticalGroup.List Identifier="NI"><PoliticalGroup.Member.Name MepId="5332">Le Pen Marine</PoliticalGroup.Member.Name></Result.PoliticalGroup.List></Result.Secret>
        </RollCallVote.Result>${earlyVote(votedAgainst('Le Pen Marine'))}`
      )
    )
    expect(
      votes.status === 'success' &&
        votes.data.map(({ lines, number }) => [number, lines.length])
    ).toEqual([
      [1, 0],
      [2, 1]
    ])
  })

  it('[european-parliament] refuses the file of another sitting day', () => {
    const votes = read(
      `<PV.RollCallVoteResults Sitting.Date="2010-10-21"></PV.RollCallVoteResults>`
    )
    expect(votes.status).toBe('failure')
  })

  it('[european-parliament] reads a file the Parliament dates the day before under the day of its address', () => {
    const votes = read(
      `<PV.RollCallVoteResults Sitting.Date="2018-01-17">
        <RollCallVote.Result Date="2018-01-17" Number="1."><RollCallVote.Description.Text>the bill 18/01/2018 12:08:46.000</RollCallVote.Description.Text></RollCallVote.Result>
      </PV.RollCallVoteResults>`,
      '2018-01-18'
    )
    expect(votes.status === 'success' && votes.data[0]?.date).toBe('2018-01-18')
  })
})
