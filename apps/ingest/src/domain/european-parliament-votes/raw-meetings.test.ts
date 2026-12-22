import { describe, expect, it } from 'vitest'

import { readMeetingsFile } from '@/domain/european-parliament-votes/raw-meetings.ts'

const read = (meetings: object[]) =>
  readMeetingsFile({
    path: 'meetings',
    text: JSON.stringify({ data: meetings })
  })

describe('readMeetingsFile', () => {
  it('[european-parliament] lists the plenary sittings, whichever way the year writes their date', () => {
    expect(
      read([
        { activity_date: '2020-01-13', activity_id: 'MTG-PL-2020-01-13' },
        {
          activity_id: 'MTG-PL-2019-07-02',
          'eli-dl:activity_date': { '@value': '2019-07-02T00:00:00+02:00' }
        }
      ])
    ).toEqual({ data: ['2020-01-13', '2019-07-02'], status: 'success' })
  })

  it('[european-parliament] leaves out a meeting that is not a plenary sitting', () => {
    expect(
      read([{ activity_date: '2020-01-13', activity_id: 'MTG-CM-2020-01-13' }])
    ).toEqual({ data: [], status: 'success' })
  })

  it('[european-parliament] reads a year the API lists nothing of as no sitting', () => {
    expect(readMeetingsFile({ path: 'meetings', text: '' })).toEqual({
      data: [],
      status: 'success'
    })
  })
})
