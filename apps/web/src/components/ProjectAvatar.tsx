import type { ProjectDto } from '@sillage/protocol'
import { cx } from './ui'

/** One or two capitals: first letters of the first two words, else the first two characters. */
export function projectInitials(name: string): string {
  const words = name.trim().split(/[\s\-_/.]+/).filter(Boolean)
  const letters = words.length > 1 ? `${words[0]![0]}${words[1]![0]}` : (words[0] ?? '').slice(0, 2)
  return letters.toUpperCase()
}

/** Dark or light ink for a `#rrggbb` fill, by perceived luminance. */
function inkFor(hex: string): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!match) return '#111'
  const n = parseInt(match[1]!, 16)
  const luma = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return luma > 0.6 ? '#111' : '#fff'
}

/**
 * Project marker: the uploaded image, else a rounded tile in the project color carrying its
 * initials (so a session list reads project by project at a glance), else a color dot when no name
 * is available. All variants share the same box so names stay aligned across mixed lists.
 */
export function ProjectAvatar({
  project,
  className = 'size-4',
}: {
  project: (Pick<ProjectDto, 'image' | 'color'> & { name?: string }) | undefined
  /** Box size. */
  className?: string
}) {
  if (project?.image) {
    return (
      <img
        src={project.image.url}
        alt=""
        // Contain rather than cover: cropped logos become unrecognizable.
        className={cx('shrink-0 rounded-[22%] object-contain', className)}
      />
    )
  }

  if (project?.name) {
    const fill = project.color ?? 'var(--sg-accent)'
    return (
      <span
        aria-hidden
        className={cx('flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] font-bold leading-none', className)}
        style={{ background: fill, color: project.color ? inkFor(project.color) : 'var(--sg-accent-ink)', containerType: 'size' }}
      >
        <span style={{ fontSize: '46cqh' }}>{projectInitials(project.name)}</span>
      </span>
    )
  }

  return (
    <span aria-hidden className={cx('flex shrink-0 items-center justify-center', className)}>
      <span
        className="size-1/2 rounded-full"
        style={{ background: project?.color ?? 'var(--sg-accent)' }}
      />
    </span>
  )
}
