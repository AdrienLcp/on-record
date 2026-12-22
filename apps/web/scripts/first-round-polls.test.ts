import { describe, expect, it } from 'vitest'

import {
  candidateMeansOf,
  firstRoundPollsEnded,
  type Poll
} from './first-round-polls.ts'

/** The shapes of the real page: a header over two rows, a colour strip, a poll of two hypotheses, an event row, and older tables. */
const PAGE = `== Sondages concernant le premier tour ==
=== Année 2026 ===
==== Second semestre 2026 ====
===== Décembre 2026 =====
{{Sticky header}}
{| class="wikitable sticky-header"
! rowspan=2 width=120px scope=col | Sondeur
! rowspan=2 width=70px scope=col | Date
! rowspan=2 width=70px scope=col | Échantillon
! width=70px scope=col | [[Fichier:M.jpg|alt=Jean-Luc Mélenchon|50x50px]]<br>[[Jean-Luc Mélenchon|Mélenchon]]<br><small>([[La France insoumise|LFI]])</small>
! width=70px scope=col | [[Fichier:G.jpg|50x50px]]<br>[[Raphaël Glucksmann|Glucksmann]]<ref group="alpha" name="S">Sauf précision contraire.</ref><br><small>([[Place publique (parti politique)|PP]])<ref group=alpha name="S"/></small>
! width=70px scope=col | [[Fichier:L.jpg|50x50px]]<br>[[Marine Le Pen|Le Pen]]<br><small>([[Rassemblement national|RN]])</small>
! width="70px" scope="col" | Autres
|- style="line-height:5px;"
| {{Infobox Parti politique français/couleurs|LFI}} |
| {{Infobox Parti politique français/couleurs|PP}} |
| {{Infobox Parti politique français/couleurs|RN}} |
| {{Infobox Parti politique français/couleurs|DIV}} |
|-
| rowspan="2" style="{{Sondeur|Harris}}" | [https://example.org/notice.pdf Harris]<br><small>''pour [[M6]] et [[RTL]]''</small>
| rowspan="2" |30 novembre-2 décembre
| rowspan="2" |{{formatnum:2059}}
| {{Infobox Parti politique français/couleurs|LFI}} | '''{{blanc|19}}'''
|10
| {{Infobox Parti politique français/couleurs|RN}} | '''{{blanc|31}}'''
|<1
|-
|18
|12<br><small>'''[[François Hollande|Hollande]]'''</small>
| {{Infobox Parti politique français/couleurs|RN}} | '''{{blanc|33}}'''
|1<br><small>[[Jean Lassalle|Lassalle]]</small><hr>0,5<br><small>[[Philippe Poutou|Poutou]]</small>
|-
| colspan="7" style="background:#ccc" | 13 décembre : retrait de [[Marine Tondelier]]
|-
| [https://example.org/other.pdf Ifop]
|1er décembre
|{{formatnum:1605}}
|20
|—
|30
|—
|}
===== Octobre-novembre 2026 =====
{| class="wikitable"
! Sondeur !! Date !! Échantillon !! [[Jean-Luc Mélenchon|Mélenchon]] !! [[Marine Le Pen|Le Pen]]
|-
| Elabe || 27-28 novembre || 1000 || 17 || 34
|-
| Odoxa || 3-4 novembre || 1000 || 16 || 35
|}
==== Premier semestre 2026 ====
{| class="wikitable"
! Sondeur !! Date !! Échantillon !! [[Marine Le Pen|Le Pen]]
|-
| Ifop || 2-3 juin || 1000
|}
== Sondages concernant le second tour ==
{| class="wikitable"
! Sondeur !! Date !! Échantillon !! [[Marine Le Pen|Le Pen]]
|-
| Ifop || 15-16 décembre || 1000 || 55
|}
`

const WINDOW = { since: '2026-11-22', until: '2026-12-22' }

const pollOf = (scores: Record<string, number>): Poll => ({
  end: '2026-12-01',
  hypothesisCount: 1,
  pollster: 'Ifop',
  scores: Object.entries(scores).map(([candidate, percent]) => ({
    candidate,
    percent
  })),
  start: '2026-12-01'
})

describe('firstRoundPollsEnded', () => {
  it('[polls] reads the polls of the window, their fieldwork and their hypotheses', () => {
    expect(
      firstRoundPollsEnded(PAGE, WINDOW).map(
        ({ end, hypothesisCount, pollster, start }) =>
          [pollster, start, end, hypothesisCount].join(' ')
      )
    ).toEqual([
      'Harris 2026-11-30 2026-12-02 2',
      'Ifop 2026-12-01 2026-12-01 1',
      'Elabe 2026-11-27 2026-11-28 1'
    ])
  })

  it('[polls] gives a figure to the person its cell names, not to the column', () => {
    const [harris] = firstRoundPollsEnded(PAGE, WINDOW)

    expect(harris?.scores).toEqual([
      { candidate: 'Mélenchon', percent: 19 },
      { candidate: 'Glucksmann', percent: 10 },
      { candidate: 'Le Pen', percent: 31 },
      { candidate: 'Autres', percent: 0.5 },
      { candidate: 'Mélenchon', percent: 18 },
      { candidate: 'Hollande', percent: 12 },
      { candidate: 'Le Pen', percent: 33 },
      { candidate: 'Lassalle', percent: 1 },
      { candidate: 'Poutou', percent: 0.5 }
    ])
  })

  it('[polls] leaves out the polls ended after the window', () => {
    expect(
      firstRoundPollsEnded(PAGE, { ...WINDOW, until: '2026-12-01' }).map(
        (poll) => poll.pollster
      )
    ).toEqual(['Ifop', 'Elabe'])
  })

  it('[polls] refuses a row it does not understand, once the window reaches its table', () => {
    expect(() =>
      firstRoundPollsEnded(PAGE, { ...WINDOW, since: '2026-06-01' })
    ).toThrow('a row has 3 cells under 4 columns: "Ifop"')
  })

  it('[polls] refuses a cell that is not a figure', () => {
    expect(() =>
      firstRoundPollsEnded(PAGE.replace('|10\n', '|n.c.\n'), WINDOW)
    ).toThrow('a cell under Glucksmann is not a figure: "n.c."')
  })

  it('[polls] refuses a page without its first-round section', () => {
    expect(() => firstRoundPollsEnded('== Autre ==', WINDOW)).toThrow(
      'the page has no first-round section'
    )
  })
})

describe('candidateMeansOf', () => {
  it('[polls] means the hypotheses of a poll, then the polls that test the candidate', () => {
    expect(candidateMeansOf(firstRoundPollsEnded(PAGE, WINDOW))).toEqual([
      { candidate: 'Le Pen', mean: 32, pollCount: 3 },
      { candidate: 'Mélenchon', mean: 18.5, pollCount: 3 },
      { candidate: 'Hollande', mean: 12, pollCount: 1 },
      { candidate: 'Glucksmann', mean: 10, pollCount: 1 },
      { candidate: 'Lassalle', mean: 1, pollCount: 1 },
      { candidate: 'Autres', mean: 0.5, pollCount: 1 },
      { candidate: 'Poutou', mean: 0.5, pollCount: 1 }
    ])
  })

  it('[polls] rounds a mean to one decimal, half up', () => {
    expect(
      candidateMeansOf([pollOf({ Lisnard: 16.4 }), pollOf({ Lisnard: 16.5 })])
    ).toEqual([{ candidate: 'Lisnard', mean: 16.5, pollCount: 2 }])
  })
})
