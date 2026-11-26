import { useSyncExternalStore } from 'react'
import type { ConversationStatus } from '@sillage/protocol'

/**
 * Sound played when a session needs the person: its turn ended and nothing else is running, or it
 * stopped to ask for an answer or a permission. The file is a local asset (`public/sounds/`); when
 * it is absent the sound is simply skipped. Settings are per device, like browser notifications.
 */

export const TURN_SOUND_URL = '/sounds/abattez-la-citadelle.mp3'

const ENABLED_KEY = 'sillage.turnSound'
const VOLUME_KEY = 'sillage.turnSoundVolume'
/** A burst of sessions finishing together would stack identical sounds. */
const MIN_GAP_MS = 1500

const listeners = new Set<() => void>()
let lastPlayedAt = 0

export function turnSoundEnabled(): boolean {
  return localStorage.getItem(ENABLED_KEY) !== 'off'
}

export function turnSoundVolume(): number {
  const raw = Number(localStorage.getItem(VOLUME_KEY))
  return Number.isFinite(raw) && localStorage.getItem(VOLUME_KEY) !== null ? Math.min(1, Math.max(0, raw)) : 0.7
}

export function setTurnSoundEnabled(enabled: boolean): void {
  if (enabled) localStorage.removeItem(ENABLED_KEY)
  else localStorage.setItem(ENABLED_KEY, 'off')
  for (const listener of listeners) listener()
}

export function setTurnSoundVolume(volume: number): void {
  localStorage.setItem(VOLUME_KEY, String(volume))
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTurnSoundSettings(): { enabled: boolean; volume: number } {
  const enabled = useSyncExternalStore(subscribe, turnSoundEnabled, () => true)
  const volume = useSyncExternalStore(subscribe, turnSoundVolume, () => 0.7)
  return { enabled, volume }
}

/** Play now, ignoring the enabled switch: used by the test button. */
export function playTurnSoundNow(): void {
  const audio = new Audio(TURN_SOUND_URL)
  audio.volume = turnSoundVolume()
  // Autoplay may be refused before any interaction, and the asset may be missing: neither matters.
  audio.play().catch(() => undefined)
}

/**
 * Whether a status change needs the person. `previous` is undefined for the first push about a
 * thread, which says nothing about a change. A stop requested by the person (`interrupted`) does
 * not call them back.
 */
export function needsPerson(input: {
  previous: ConversationStatus | undefined
  status: ConversationStatus
  wasBusy: boolean
  busy: boolean
}): boolean {
  const { previous, status, wasBusy, busy } = input
  if (previous === undefined) return false
  if (wasBusy && !busy) return status !== 'interrupted'
  return status === 'awaiting_input' && previous !== 'awaiting_input'
}

export function notifyTurnSound(): void {
  if (!turnSoundEnabled()) return
  const now = Date.now()
  if (now - lastPlayedAt < MIN_GAP_MS) return
  lastPlayedAt = now
  playTurnSoundNow()
}
