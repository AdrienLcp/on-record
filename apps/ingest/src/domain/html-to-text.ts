import { decodeHTML } from 'entities'

/** A fragment of HTML or XML markup as one line of plain text. */
export const htmlToText = (html: string): string =>
  decodeHTML(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
