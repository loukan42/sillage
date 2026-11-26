/**
 * Thematic view of an instructions document. The stored text stays plain Markdown (agents receive it
 * unchanged); a theme is a level-2 heading (`## Development`) and everything up to the next one is
 * its content. Text before the first heading is kept apart as the preamble. Headings inside code
 * fences are content. Parsing then serializing an untouched document returns it unchanged.
 */
export interface InstructionSection {
  title: string
  /** Raw text after the heading line, up to the next heading. */
  body: string
}

export interface InstructionDocument {
  preamble: string
  sections: InstructionSection[]
}

/** Themes offered when adding one; titles are catalog keys resolved by the caller. */
export const SUGGESTED_THEMES = ['development', 'mcp', 'guardrails', 'conventions', 'git', 'writing'] as const
export type SuggestedTheme = (typeof SUGGESTED_THEMES)[number]

export function parseInstructions(text: string): InstructionDocument {
  const lines = text.split('\n')
  let preamble = ''
  const sections: InstructionSection[] = []
  let fence: string | null = null
  let current: InstructionSection | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!
    const raw = i < lines.length - 1 ? `${line}\n` : line
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1]
    if (marker) {
      if (fence === null) fence = marker[0]!
      else if (marker[0] === fence) fence = null
    }
    const heading = fence === null && !marker ? /^## (.*?)\r?$/.exec(line) : null
    if (heading) {
      current = { title: heading[1]!, body: '' }
      sections.push(current)
    } else if (current) current.body += raw
    else preamble += raw
  }
  return { preamble, sections }
}

export function serializeInstructions(doc: InstructionDocument): string {
  let out = doc.preamble
  if (doc.sections.length > 0 && out !== '' && !out.endsWith('\n')) out += '\n'
  for (const section of doc.sections) {
    out += `## ${section.title}\n${section.body}`
    if (section.body !== '' && !section.body.endsWith('\n')) out += '\n'
  }
  return out
}

/** The body as shown in a text box: one trailing newline belongs to the layout, not the content. */
export function bodyForEditing(body: string): string {
  return body.endsWith('\n') ? body.slice(0, -1) : body
}

/** Inverse of `bodyForEditing`: sections stay line-terminated so the next heading starts a line. */
export function bodyFromEditing(value: string): string {
  return `${value}\n`
}

export function moveSection(doc: InstructionDocument, index: number, delta: -1 | 1): InstructionDocument {
  const target = index + delta
  if (target < 0 || target >= doc.sections.length) return doc
  const sections = [...doc.sections]
  ;[sections[index], sections[target]] = [sections[target]!, sections[index]!]
  return { ...doc, sections }
}
