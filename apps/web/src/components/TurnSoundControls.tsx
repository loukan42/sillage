import { Volume2 } from 'lucide-react'
import { useTranslate } from '../lib/i18n'
import { playTurnSoundNow, setTurnSoundEnabled, setTurnSoundVolume, useTurnSoundSettings } from '../lib/turn-sound'
import { Button, Card, CardBody, Switch } from './ui'

/** Sound when a session needs the person, on this device. */
export function TurnSoundControls() {
  const t = useTranslate()
  const { enabled, volume } = useTurnSoundSettings()
  return (
    <Card>
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Volume2 size={16} className="mt-0.5 shrink-0 text-ink-faint" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">{t('turnSound.title')}</p>
            <p className="text-xs text-ink-faint">{t('turnSound.description')}</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setTurnSoundEnabled} label={t('turnSound.title')} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-ink-soft">
            {t('turnSound.volume')}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              disabled={!enabled}
              onChange={(event) => setTurnSoundVolume(Number(event.target.value))}
              className="w-40 accent-[var(--sg-accent)]"
            />
          </label>
          <Button size="sm" variant="secondary" onClick={playTurnSoundNow}>
            {t('turnSound.test')}
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}
