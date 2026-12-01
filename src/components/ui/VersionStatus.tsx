import { CircleArrowUp, CircleCheck, RefreshCw } from 'lucide-react'
import type { UpdateState } from '../../hooks/useUpdateCheck'
import { describeLastCheck } from '../../lib/updates'
import { Icon } from './Icon'
import styles from './VersionStatus.module.css'

interface VersionStatusProps {
  updates: UpdateState
  onCheck: () => void
  onOpenRelease: (url: string) => void
}

/** Versión instalada en el pie del panel. Clic: abre la release nueva o comprueba de nuevo. */
export function VersionStatus({ updates, onCheck, onOpenRelease }: VersionStatusProps) {
  const { status, update, lastCheckedAt } = updates
  const version = `v${__APP_VERSION__}`

  if (status === 'update' && update) {
    return (
      <button
        className={`${styles.chip} ${styles.available}`}
        title={`Open the Timer Keeper v${update.version} release page`}
        onClick={() => onOpenRelease(update.url)}
      >
        <Icon icon={CircleArrowUp} size={13} />
        Update v{update.version}
      </button>
    )
  }

  const checked = lastCheckedAt ? `Up to date, checked ${describeLastCheck(lastCheckedAt)}. ` : ''
  return (
    <button
      className={styles.chip}
      title={status === 'checking' ? 'Checking for updates…' : `${checked}Click to check for updates.`}
      disabled={status === 'checking'}
      onClick={onCheck}
    >
      {status === 'checking' ? (
        <Icon icon={RefreshCw} size={12} className={styles.spin} />
      ) : status === 'up-to-date' ? (
        <Icon icon={CircleCheck} size={12} />
      ) : null}
      {version}
    </button>
  )
}
