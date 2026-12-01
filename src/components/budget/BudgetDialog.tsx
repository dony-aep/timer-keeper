import { useState } from 'react'
import { Input, Label, NumberField, ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import type { ProjectEntry } from '../../types/data'
import { useTimerClock } from '../../context/TimerContext'
import { budgetInputSeconds } from '../../lib/budget'
import { formatTime } from '../../lib/time'
import { Button } from '../ui/Button'
import { PanelDialog } from '../ui/Modal'
import styles from './BudgetDialog.module.css'

type Mode = 'total' | 'more'

interface BudgetDialogProps {
  entry: ProjectEntry | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSave: (seconds: number | null) => void
}

/** Se monta con cada apertura, así los campos arrancan del presupuesto guardado. */
function BudgetForm({ entry, close, onSave }: { entry: ProjectEntry; close: () => void; onSave: BudgetDialogProps['onSave'] }) {
  const { liveSeconds } = useTimerClock()
  const tracked = Math.floor(entry.totalSeconds + liveSeconds)
  const saved = entry.budget?.seconds ?? 0
  const [mode, setMode] = useState<Mode>('total')
  const [hours, setHours] = useState(saved ? Math.floor(saved / 3600) : Number.NaN)
  const [minutes, setMinutes] = useState(saved ? Math.floor((saved % 3600) / 60) : Number.NaN)

  const input = budgetInputSeconds(hours, minutes)
  const budget = input === null ? null : mode === 'total' ? input : tracked + input
  const left = budget === null ? 0 : budget - tracked

  const explanation =
    tracked === 0
      ? 'Nothing is tracked yet, so both options give the same budget.'
      : mode === 'total'
        ? `Hours for the whole project. The ${formatTime(tracked)} already tracked count toward it.`
        : `Hours on top of the ${formatTime(tracked)} already tracked.`

  const save = (seconds: number | null) => {
    onSave(seconds)
    close()
  }

  return (
    <div className={styles.form}>
      <p className={styles.tracked}>
        <span className={styles.trackedLabel}>Tracked so far</span>
        <span className={styles.trackedValue}>{formatTime(tracked)}</span>
      </p>

      <ToggleButtonGroup
        className={styles.toggleGroup}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[mode]}
        onSelectionChange={(keys) => setMode(keys.has('more') ? 'more' : 'total')}
        aria-label="How the budget counts"
      >
        <ToggleButton id="total" className={styles.toggleButton}>
          Whole project
        </ToggleButton>
        <ToggleButton id="more" className={styles.toggleButton}>
          Add to tracked
        </ToggleButton>
      </ToggleButtonGroup>
      <p className={styles.explanation}>{explanation}</p>

      <div className={styles.fields}>
        <NumberField className={styles.field} minValue={0} maxValue={9999} value={hours} onChange={setHours} autoFocus>
          <Label className={styles.label}>Hours</Label>
          <Input className={styles.input} placeholder="0" />
        </NumberField>
        <NumberField className={styles.field} minValue={0} maxValue={59} value={minutes} onChange={setMinutes}>
          <Label className={styles.label}>Minutes</Label>
          <Input className={styles.input} placeholder="0" />
        </NumberField>
      </div>

      <p className={styles.result} aria-live="polite">
        {budget === null
          ? 'Enter hours, minutes or both.'
          : left > 0
            ? `${formatTime(budget)} in total, ${formatTime(left)} still to go.`
            : `${formatTime(budget)} in total. That is already reached, so it starts as over.`}
      </p>

      <div className={styles.actions}>
        {entry.budget ? (
          <Button variant="ghost" onPress={() => save(null)}>
            Remove
          </Button>
        ) : null}
        <span className={styles.spacer} />
        <Button variant="key" isDisabled={budget === null} onPress={() => save(budget)}>
          Save
        </Button>
      </div>
    </div>
  )
}

export function BudgetDialog({ entry, isOpen, onOpenChange, onSave }: BudgetDialogProps) {
  return (
    <PanelDialog isOpen={isOpen && entry !== null} onOpenChange={onOpenChange} title="Time budget" compact>
      {(close) => (entry ? <BudgetForm entry={entry} close={close} onSave={onSave} /> : null)}
    </PanelDialog>
  )
}
