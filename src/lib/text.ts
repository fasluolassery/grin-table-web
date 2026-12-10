/**
 * REQ-102 (Q248a): an editor's text split into paragraphs at blank lines. Single line breaks
 * stay inside their paragraph as spaces; empty paragraphs are dropped.
 */
export const paragraphs = (text: string | null | undefined): string[] =>
  (text ?? '')
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
