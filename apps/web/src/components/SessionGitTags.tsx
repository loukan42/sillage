import type { ConversationDto } from '@sillage/protocol'
import { useTranslate } from '../lib/i18n'
import { useConversationWorktree } from '../lib/worktrees'
import { cx } from './ui'

const PR_TEXT = { open: 'text-accent', draft: 'text-ink-faint', merged: 'text-positive', closed: 'text-critical' } as const
const CHECK_DOT = { success: 'bg-positive', failure: 'bg-critical', pending: 'bg-caution' } as const

/**
 * Git status of a session at a glance, as small tags under its title: commits to push, commits it
 * is behind, uncommitted files, a merge conflict, and its pull request (state and checks). Sessions
 * outside a worktree carry nothing. Data comes from the project's shared worktree status query, so
 * rendering many rows never runs Git. The tags are read-only: the row link owns navigation.
 */
export function SessionGitTags({ conversation }: { conversation: Pick<ConversationDto, 'id' | 'projectId'> }) {
  const t = useTranslate()
  const tree = useConversationWorktree(conversation)
  if (!tree) return null

  const changes = tree.modified + tree.untracked
  const pull = tree.pullRequest
  const synced = tree.ahead === 0 && tree.behind === 0 && changes === 0 && !tree.conflicts
  const base = 'inline-flex items-center gap-0.5 font-mono tabular-nums'

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.6875rem] leading-4" data-session-git>
      {tree.conflicts && <span className={cx(base, 'text-critical')} title={t('sessionGit.conflict')} aria-label={t('sessionGit.conflict')}>⚠</span>}
      {tree.ahead > 0 && <span className={cx(base, 'text-caution')} title={t('sessionGit.ahead', { count: tree.ahead })} aria-label={t('sessionGit.ahead', { count: tree.ahead })}>↑{tree.ahead}</span>}
      {tree.behind > 0 && <span className={cx(base, 'text-caution')} title={t('sessionGit.behind', { count: tree.behind })} aria-label={t('sessionGit.behind', { count: tree.behind })}>↓{tree.behind}</span>}
      {changes > 0 && <span className={cx(base, 'text-ink-soft')} title={t('sessionGit.changes', { count: changes })} aria-label={t('sessionGit.changes', { count: changes })}>±{changes}</span>}
      {synced && <span className={cx(base, 'text-positive')} title={t('sessionGit.clean')} aria-label={t('sessionGit.clean')}>✓</span>}
      {pull && (
        <span className={cx(base, 'gap-1', PR_TEXT[pull.state])} title={`${t('worktrees.pr.link', { number: pull.number })} · ${t(`worktrees.pr.${pull.state}`)}`}>
          #{pull.number}
          {pull.checks && <span aria-hidden className={cx('size-1.5 rounded-full', CHECK_DOT[pull.checks])} />}
        </span>
      )}
    </span>
  )
}
