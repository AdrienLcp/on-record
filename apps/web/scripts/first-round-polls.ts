const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre'
]

/** A cell that reads "<1": it only touches candidates under 2 %. */
const BELOW_ONE_PERCENT = 0.5

/** Pollster, fieldwork and sample come before the candidates' columns. */
const LEADING_COLUMNS = 3

type Cell = {
  attributes: string
  columnSpan: number
  content: string
  isHeader: boolean
  rowSpan: number
}

type Score = { candidate: string; percent: number }

/** One row group of the list: a pollster, a commissioner, a fieldwork period. */
export type Poll = {
  pollster: string
  /** First and last day of fieldwork, as ISO dates. */
  start: string
  end: string
  hypothesisCount: number
  /** Every figure of every hypothesis, under the candidate it is for. */
  scores: Score[]
}

export type CandidateMean = {
  candidate: string
  /** In percent, to one decimal, half up. */
  mean: number
  /** The polls of the window that test the candidate at least once. */
  pollCount: number
}

const withoutReferences = (wikitext: string) =>
  wikitext
    .replace(/<!--.*?-->/gs, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/<ref[^>]*>.*?<\/ref>/gs, '')
    .replace(/\{\{note\|.*?\}\}/gs, '')

/** Splits on `separator` where it is not inside `{{ }}` or `[[ ]]`. */
const splitTopLevel = (text: string, separator: string): string[] => {
  const parts: string[] = []
  let depth = 0
  let partStart = 0
  let index = 0

  while (index < text.length) {
    const pair = text.slice(index, index + 2)

    if (pair === '{{' || pair === '[[') {
      depth += 1
      index += 2
    } else if (pair === '}}' || pair === ']]') {
      depth = Math.max(0, depth - 1)
      index += 2
    } else if (depth === 0 && text.startsWith(separator, index)) {
      parts.push(text.slice(partStart, index))
      index += separator.length
      partStart = index
    } else {
      index += 1
    }
  }

  return [...parts, text.slice(partStart)]
}

const spanOf = (attributes: string, name: string) =>
  Number(new RegExp(`${name}\\s*=\\s*"?(\\d+)`).exec(attributes)?.[1] ?? 1)

/** `attributes | content`: the first top-level pipe separates them. */
const cellOf = (part: string, isHeader: boolean): Cell => {
  const [first = '', ...rest] = splitTopLevel(part, '|')
  const attributes = rest.length === 0 ? '' : first.trim()

  return {
    attributes,
    columnSpan: spanOf(attributes, 'colspan'),
    content: (rest.length === 0 ? part : rest.join('|')).trim(),
    isHeader,
    rowSpan: spanOf(attributes, 'rowspan')
  }
}

const rowsOf = (tableLines: string[]): Cell[][] => {
  const rows: Cell[][] = []

  for (const line of tableLines) {
    if (line.startsWith('|}')) break
    if (line.startsWith('{|') || line.startsWith('|+')) continue

    if (line.startsWith('|-')) {
      rows.push([])
      continue
    }

    const isHeader = line.startsWith('!')
    const row = rows.at(-1)

    if (isHeader || line.startsWith('|')) {
      const cells = splitTopLevel(line.slice(1), isHeader ? '!!' : '||').map(
        (part) => cellOf(part, isHeader)
      )

      if (row) row.push(...cells)
      else rows.push(cells)
      continue
    }

    const lastCell = row?.at(-1)
    if (lastCell) lastCell.content += `\n${line}`
  }

  return rows.filter((row) => row.length > 0)
}

/** Repeats each cell over the rows and columns it spans: one cell object per poll's first column. */
const gridOf = (rows: Cell[][]): Cell[][] => {
  const carried = new Map<number, { cell: Cell; rowsLeft: number }>()

  return rows.map((row) => {
    const waiting = [...row]
    const gridRow: Cell[] = []

    while (waiting.length > 0 || carried.has(gridRow.length)) {
      const column = gridRow.length
      const fromAbove = carried.get(column)

      if (fromAbove) {
        gridRow.push(fromAbove.cell)
        if (fromAbove.rowsLeft > 1) {
          carried.set(column, {
            ...fromAbove,
            rowsLeft: fromAbove.rowsLeft - 1
          })
        } else {
          carried.delete(column)
        }
        continue
      }

      const cell = waiting.shift()
      if (!cell) break

      for (let spanned = 0; spanned < cell.columnSpan; spanned += 1) {
        if (cell.rowSpan > 1) {
          carried.set(gridRow.length, { cell, rowsLeft: cell.rowSpan - 1 })
        }
        gridRow.push(cell)
      }
    }

    return gridRow
  })
}

const plainTextOf = (wikitext: string) =>
  wikitext
    .replace(
      /\{\{(?:blanc|formatnum|abrd|nobr|noir)[|:]([^{}|]*)[^{}]*\}\}/gi,
      '$1'
    )
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replaceAll("'''", '')
    .replaceAll("''", '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replace(/\s+/g, ' ')
    .trim()

const SMALL_PRINT = /<small>(.*?)<\/small>/s
const EVERY_SMALL_PRINT = /<small>.*?<\/small>/gs
const DASHES = ['', '—', '–', '-', '−']

/**
 * The figures of one cell under `column`: one, or several split by `<hr>`.
 * A figure with a name in small print is that person's, not the column's:
 * François Hollande tested in Raphaël Glucksmann's column is not Glucksmann.
 */
const scoresOf = (cell: Cell, column: string): Score[] =>
  cell.content.split(/<hr\s*\/?>/).flatMap((piece) => {
    const named = SMALL_PRINT.exec(piece)?.[1]
    const figure = plainTextOf(piece.replace(EVERY_SMALL_PRINT, ''))
    if (DASHES.includes(figure)) return []

    const [, bound, digits] =
      /^([<>≤]?)\s*(\d+(?:[.,]\d+)?)\s*%?$/.exec(figure) ?? []
    if (digits === undefined) {
      throw new Error(`a cell under ${column} is not a figure: "${figure}"`)
    }

    return {
      candidate: named ? plainTextOf(named) : column,
      percent:
        bound === '<' ? BELOW_ONE_PERCENT : Number(digits.replace(',', '.'))
    }
  })

const isoDate = (year: number, month: number, day: number) =>
  Temporal.PlainDate.from(
    { day, month, year },
    { overflow: 'reject' }
  ).toString()

/** "27-30 novembre", "30 octobre-2 novembre", "1er décembre", in a table of `tableYear`. */
const fieldworkOf = (text: string, tableYear: number) => {
  const days = [
    ...text
      .toLowerCase()
      .replaceAll('1er', '1')
      .matchAll(/(\d{1,2})\s*([a-zéûô]+)?\s*(\d{4})?/g)
  ].map(([, day, month = '', year]) => ({
    day: Number(day),
    month: MONTHS.indexOf(month) + 1,
    year: year === undefined ? null : Number(year)
  }))
  const first = days.at(0)
  const last = days.at(-1)

  if (!first || !last || last.month === 0) {
    throw new Error(`a fieldwork period is not dated: "${text}"`)
  }

  const endYear = last.year ?? tableYear
  const startMonth = first.month || last.month
  const startYear =
    first.year ?? (startMonth > last.month ? endYear - 1 : endYear)

  return {
    end: isoDate(endYear, last.month, last.day),
    start: isoDate(startYear, startMonth, first.day)
  }
}

/** A candidate's column is headed by a portrait, then a link to their article: its text is their name here. */
const columnNameOf = (header: Cell) => {
  const [, article] =
    [...header.content.matchAll(/\[\[([^\]]*)\]\]/g)].find(
      ([, link = '']) => !link.toLowerCase().startsWith('fichier')
    ) ?? []

  return article?.split('|').at(-1)?.trim() ?? plainTextOf(header.content)
}

const isColourStrip = (row: Cell[], columnCount: number) =>
  row.every((cell) => plainTextOf(cell.content) === '') ||
  row.length === columnCount - LEADING_COLUMNS

const pollsOfTable = (tableLines: string[], year: number): Poll[] => {
  const [header = [], ...rows] = gridOf(
    rowsOf(withoutReferences(tableLines.join('\n')).split('\n'))
  )
  const columns = header.map(columnNameOf)
  const polls = new Map<Cell, Poll>()

  for (const row of rows) {
    const [pollster, fieldwork] = row
    if (!pollster || !fieldwork || pollster.isHeader) continue
    // An event (a withdrawal, a primary) is one cell across the table.
    if (pollster.columnSpan > columns.length / 2) continue

    if (row.length !== columns.length) {
      if (isColourStrip(row, columns.length)) continue
      throw new Error(
        `a row has ${row.length} cells under ${columns.length} columns: "${plainTextOf(pollster.content).slice(0, 80)}"`
      )
    }

    const poll = polls.get(pollster) ?? {
      ...fieldworkOf(plainTextOf(fieldwork.content), year),
      hypothesisCount: 0,
      pollster: plainTextOf(pollster.content.replace(EVERY_SMALL_PRINT, '')),
      scores: []
    }
    // Keyed by cell: a figure that spans two columns is counted once.
    const figures = new Map(
      row
        .map((cell, index): [Cell, string] => [cell, columns[index] ?? ''])
        .slice(LEADING_COLUMNS)
    )

    polls.set(pollster, {
      ...poll,
      hypothesisCount: poll.hypothesisCount + 1,
      scores: [
        ...poll.scores,
        ...[...figures].flatMap(([cell, column]) => scoresOf(cell, column))
      ]
    })
  }

  return [...polls.values()]
}

const HEADING = /^(=+)\s*(.*?)\s*=+\s*$/
const FIRST_ROUND = /premier tour/i

/** The first-round part of the page: one table per period, the newest first, each under a heading that bears its year or under a year's. */
const firstRoundTablesOf = (wikitext: string) => {
  const lines = wikitext.split('\n')
  const start = lines.findIndex((line) => {
    const [, marks, title = ''] = HEADING.exec(line) ?? []

    return marks === '==' && FIRST_ROUND.test(title)
  })
  if (start === -1) {
    throw new Error('the page has no first-round section: its layout changed')
  }

  const tables: { lines: string[]; year: number }[] = []
  let year: number | null = null

  for (const line of lines.slice(start + 1)) {
    const [, marks, title = ''] = HEADING.exec(line) ?? []
    if (marks === '==') break

    if (marks) {
      const titleYear = title.match(/\d{4}/g)?.at(-1)
      if (titleYear) year = Number(titleYear)
    } else if (line.startsWith('{|')) {
      if (year === null) {
        throw new Error('a table of polls stands under no year')
      }
      tables.push({ lines: [line], year })
    } else {
      tables.at(-1)?.lines.push(line)
    }
  }

  return tables
}

/**
 * The first-round polls of the French Wikipedia list whose fieldwork ended
 * from `since` to `until`, both ISO dates. Two polls by one pollster over the
 * same days for two commissioners are two polls. Anything the tables hold
 * that is not understood throws, naming it, rather than being left out of a
 * mean.
 */
export const firstRoundPollsEnded = (
  wikitext: string,
  { since, until }: { since: string; until: string }
): Poll[] => {
  const polls: Poll[] = []

  for (const table of firstRoundTablesOf(wikitext)) {
    const tablePolls = pollsOfTable(table.lines, table.year)
    polls.push(...tablePolls)
    // Tables run from the newest period to the oldest: the ones after this are older still.
    if (tablePolls.some((poll) => poll.end < since)) break
  }

  return polls.filter((poll) => poll.end >= since && poll.end <= until)
}

const meanOf = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** To one decimal, half up; the six decimals absorb the float's noise first. */
const toOneDecimal = (value: number) =>
  Math.round(Number((value * 10).toFixed(6))) / 10

/**
 * Each candidate's mean over `polls`, highest first: a poll's share for a
 * candidate is the mean of its hypotheses where the candidate stands, and the
 * polls that never test the candidate are left out of their mean.
 */
export const candidateMeansOf = (polls: Poll[]): CandidateMean[] => {
  const sharesByCandidate = new Map<string, number[]>()

  for (const poll of polls) {
    const percents = Map.groupBy(poll.scores, (score) => score.candidate)

    for (const [candidate, scores] of percents) {
      sharesByCandidate.set(candidate, [
        ...(sharesByCandidate.get(candidate) ?? []),
        meanOf(scores.map((score) => score.percent))
      ])
    }
  }

  return [...sharesByCandidate]
    .map(([candidate, shares]) => ({
      candidate,
      mean: toOneDecimal(meanOf(shares)),
      pollCount: shares.length
    }))
    .sort((a, b) => b.mean - a.mean)
}
