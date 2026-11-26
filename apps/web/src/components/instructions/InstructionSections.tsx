import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import {
  SUGGESTED_THEMES,
  bodyForEditing,
  bodyFromEditing,
  moveSection,
  parseInstructions,
  serializeInstructions,
  type InstructionDocument,
} from '../../lib/instruction-sections'
import { useTranslate } from '../../lib/i18n'
import { IconButton, cx } from '../ui'

const FIELD =
  'w-full rounded-md border border-line bg-sunken px-3 py-2 text-[0.8125rem] leading-relaxed text-ink outline-none placeholder:text-ink-faint hover:border-line-strong focus:border-accent'

/**
 * Instructions grouped by theme. It edits the same Markdown the plain editor does: each theme is a
 * `## heading` and its content, so agents receive exactly the text they always did and nothing
 * stored changes shape. Switching between this view and the text view loses nothing.
 */
export function InstructionSections({
  value,
  onChange,
  canEdit,
}: {
  value: string
  onChange: (text: string) => void
  canEdit: boolean
}) {
  const t = useTranslate()
  const doc = useMemo(() => parseInstructions(value), [value])
  const commit = (next: InstructionDocument) => onChange(serializeInstructions(next))
  const taken = new Set(doc.sections.map((section) => section.title.trim().toLowerCase()))
  const suggestions = SUGGESTED_THEMES.map((name) => ({ name, title: t(`instructions.theme.${name}`) })).filter(
    (suggestion) => !taken.has(suggestion.title.toLowerCase()),
  )
  const add = (title: string) => commit({ ...doc, sections: [...doc.sections, { title, body: '\n' }] })

  return (
    <div className="flex flex-col gap-3">
      {doc.preamble.trim() ? (
        <section className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-ink-soft" htmlFor="instructions-preamble">
            {t('instructions.themes.preamble')}
          </label>
          <textarea
            id="instructions-preamble"
            value={doc.preamble}
            readOnly={!canEdit}
            rows={Math.min(8, doc.preamble.split('\n').length + 1)}
            spellCheck={false}
            onChange={(event) => commit({ ...doc, preamble: event.target.value })}
            className={cx(FIELD, 'resize-y font-mono')}
          />
        </section>
      ) : null}

      {doc.sections.length === 0 ? (
        <p className="rounded-md border border-dashed border-line px-4 py-3 text-sm text-ink-faint">
          {t('instructions.themes.empty')}
        </p>
      ) : null}

      <ul className="flex flex-col gap-3">
        {doc.sections.map((section, index) => {
          const lines = bodyForEditing(section.body).split('\n').filter((line) => line.trim()).length
          return (
            <li key={index} className="flex flex-col gap-2 rounded-md border border-line bg-surface p-3">
              <div className="flex items-center gap-2">
                <input
                  value={section.title}
                  readOnly={!canEdit}
                  aria-label={t('instructions.themes.title')}
                  onChange={(event) => {
                    const sections = [...doc.sections]
                    sections[index] = { ...section, title: event.target.value }
                    commit({ ...doc, sections })
                  }}
                  className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-ink outline-none hover:border-line focus:border-accent"
                />
                <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                  {t('instructions.themes.lines', { count: lines })}
                </span>
                {canEdit ? (
                  <>
                    <IconButton label={t('instructions.themes.moveUp')} disabled={index === 0} onClick={() => commit(moveSection(doc, index, -1))}>
                      <ChevronUp size={15} />
                    </IconButton>
                    <IconButton label={t('instructions.themes.moveDown')} disabled={index === doc.sections.length - 1} onClick={() => commit(moveSection(doc, index, 1))}>
                      <ChevronDown size={15} />
                    </IconButton>
                    <IconButton
                      label={t('instructions.themes.remove')}
                      onClick={() => {
                        if (lines > 0 && !confirm(t('instructions.themes.removeConfirm', { title: section.title }))) return
                        commit({ ...doc, sections: doc.sections.filter((_, i) => i !== index) })
                      }}
                    >
                      <Trash2 size={15} />
                    </IconButton>
                  </>
                ) : null}
              </div>
              <textarea
                value={bodyForEditing(section.body)}
                readOnly={!canEdit}
                rows={Math.max(3, Math.min(16, bodyForEditing(section.body).split('\n').length + 1))}
                spellCheck={false}
                aria-label={t('instructions.themes.content', { title: section.title })}
                placeholder={t('instructions.themes.placeholder')}
                onChange={(event) => {
                  const sections = [...doc.sections]
                  sections[index] = { ...section, body: bodyFromEditing(event.target.value) }
                  commit({ ...doc, sections })
                }}
                className={cx(FIELD, 'resize-y font-mono')}
              />
            </li>
          )
        })}
      </ul>

      {canEdit ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-faint">{t('instructions.themes.add')}</span>
          {suggestions.map(({ name, title }) => (
            <button
              key={name}
              type="button"
              onClick={() => add(title)}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-xs text-ink-soft hover:border-line-strong hover:text-ink"
            >
              <Plus size={12} />
              {title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => add(t('instructions.themes.newTitle'))}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-line-strong px-2.5 py-1 text-xs text-ink-soft hover:text-ink"
          >
            <Plus size={12} />
            {t('instructions.themes.other')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
