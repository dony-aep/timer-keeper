import { Flag, Pencil } from 'lucide-react'
import type { ProjectEntry } from '../../types/data'
import { useTimerClock } from '../../context/TimerContext'
import { budgetStatus } from '../../lib/budget'
import { formatTime } from '../../lib/time'
import { Button, IconButton } from '../ui/Button'
import styles from './BudgetLine.module.css'

interface BudgetLineProps {
  /** Proyecto conectado al timer: el segundero solo cuenta para él. */
  entry: ProjectEntry
  onEdit: () => void
}

export function BudgetLine({ entry, onEdit }: BudgetLineProps) {
  const { liveSeconds } = useTimerClock()
  const status = budgetStatus(entry, liveSeconds)

  if (!status) {
    return (
      <Button variant="ghost" icon={Flag} className={styles.setButton} onPress={onEdit}>
        Set time budget
      </Button>
    )
  }

  const over = status.remainingSeconds < 0
  return (
    <div className={styles.line}>
      <div className={styles.head}>
        <span className={over ? `${styles.remaining} ${styles.over}` : styles.remaining}>
          {over ? `${formatTime(-status.remainingSeconds)} over` : `${formatTime(status.remainingSeconds)} left`}
        </span>
        <span className={styles.of}>of {formatTime(status.budgetSeconds)}</span>
        <IconButton icon={Pencil} size={14} aria-label="Edit time budget" onPress={onEdit} />
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Time budget used"
        aria-valuemin={0}
        aria-valuemax={status.budgetSeconds}
        aria-valuenow={Math.min(status.spentSeconds, status.budgetSeconds)}
      >
        <div
          className={over ? `${styles.fill} ${styles.fillOver}` : styles.fill}
          style={{ transform: `scaleX(${status.fraction})` }}
        />
      </div>
    </div>
  )
}
