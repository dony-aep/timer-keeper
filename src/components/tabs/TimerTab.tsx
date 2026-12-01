import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ListBox, ListBoxItem } from 'react-aria-components'
import { ArrowLeftRight, Clapperboard, FolderOpen, Pause, Play, RefreshCw, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useTimer, useTimerClock } from '../../context/TimerContext'
import { useToasts } from '../toast/ToastProvider'
import { Button, IconButton } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { SearchField } from '../ui/SearchField'
import { EmptyState } from '../ui/EmptyState'
import { BudgetLine } from '../budget/BudgetLine'
import { BudgetDialog } from '../budget/BudgetDialog'
import { ConfirmDialog, type ConfirmRequest } from '../ui/ConfirmDialog'
import { basename } from '../../lib/store'
import { formatTime, formatDescriptive, readoutScale } from '../../lib/time'
import styles from './TimerTab.module.css'

/**
 * HH:MM:SS split into standalone digit groups + colon spans so the colons
 * (and only the colons) can dim every other second while the timer runs. Descriptive
 * format has no fixed shape, so it renders as unit blocks that wrap instead.
 */
function TimeReadout({
  seconds,
  descriptive,
  running,
}: {
  seconds: number
  descriptive: boolean
  running: boolean
}) {
  const timeClass = running ? `${styles.time} ${styles.timeLive}` : styles.time
  if (descriptive) {
    // Una unidad por bloque: con muchas horas el texto baja de línea entre unidades en vez
    // de salirse de la tarjeta.
    const parts = formatDescriptive(seconds).split(', ')
    return (
      <span className={`${timeClass} ${styles.timeDescriptive}`}>
        {parts.map((part, i) => (
          <span key={i} className={styles.unit}>
            {i < parts.length - 1 ? `${part},` : part}
          </span>
        ))}
      </span>
    )
  }
  const text = formatTime(seconds)
  const [h, m, s] = text.split(':')
  // Atenuados en los segundos impares: una transición por segundo en vez de una animación
  // infinita que obliga a dibujar fotogramas sin parar mientras el timer cuenta.
  const dim = running && seconds % 2 === 1
  const colonClass = dim ? `${styles.colon} ${styles.colonDim}` : styles.colon
  return (
    <span className={timeClass} style={{ '--fit': readoutScale(text) } as CSSProperties}>
      {h}
      <span className={colonClass}>:</span>
      {m}
      <span className={colonClass}>:</span>
      {s}
    </span>
  )
}

/** Solo este componente se re-renderiza con el segundero, no toda la pestaña. */
function LiveTimeReadout({ descriptive, running }: { descriptive: boolean; running: boolean }) {
  const { elapsedSeconds } = useTimerClock()
  return <TimeReadout seconds={elapsedSeconds} descriptive={descriptive} running={running} />
}

function LiveRowTime({ baseSeconds }: { baseSeconds: number }) {
  const { liveSeconds } = useTimerClock()
  return <>{formatTime(baseSeconds + liveSeconds)}</>
}

export function TimerTab() {
  const {
    store,
    running,
    currentProject,
    snapshot,
    convertedPending,
    useDescriptiveFormat,
    start,
    pause,
    resetProject,
    removeProject,
    refresh,
    openProject,
    toggleTimeFormat,
    setProjectBudget,
  } = useTimer()
  const { push } = useToasts()

  const [query, setQuery] = useState('')
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null)
  // Ruta con que se abrió el diálogo: si AE cambia de proyecto, se cierra en vez de guardar
  // los valores en el proyecto nuevo.
  const [budgetPath, setBudgetPath] = useState<string | null>(null)

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q ? store.projects.filter((p) => p.title.toLowerCase().includes(q)) : store.projects
    return list
  }, [store.projects, query])

  const currentEntry = currentProject
    ? (store.projects.find((p) => p.path === currentProject.path) ?? null)
    : null

  useEffect(() => {
    if (budgetPath !== null && budgetPath !== currentEntry?.path) setBudgetPath(null)
  }, [budgetPath, currentEntry?.path])

  const selectedProject = selectedPath
    ? (store.projects.find((p) => p.path === selectedPath) ?? null)
    : null

  const projectLabel = snapshot?.unsaved
    ? convertedPending
      ? `${convertedPending.title} (converted)*` // opened via the panel; AE made an unsaved converted copy
      : 'Untitled Project*'
    : !snapshot?.projectPath
      ? 'No project open'
      : (currentProject?.title ?? snapshot.projectName ?? basename(snapshot.projectPath))

  const requestReset = () => {
    if (running) {
      push('Please pause the timer before resetting a project.', 'warning')
      return
    }
    if (!selectedProject) return
    setConfirm({
      message: (
        <>
          Reset the timer for <strong>{selectedProject.title}</strong>? This cannot be undone.
        </>
      ),
      onConfirm: () => resetProject(selectedProject.path),
    })
  }

  const requestDelete = () => {
    if (running) {
      push('Please pause the timer before deleting a project.', 'warning')
      return
    }
    if (!selectedProject) return
    setConfirm({
      message: (
        <>
          Delete <strong>{selectedProject.title}</strong> and its tracked time? This cannot be
          undone.
        </>
      ),
      onConfirm: () => {
        removeProject(selectedProject.path)
        setSelectedPath(null)
      },
    })
  }

  return (
    <div className={styles.tab}>
      <section className={styles.display} aria-label="Timer">
        <div className={styles.readoutRow}>
          <LiveTimeReadout descriptive={useDescriptiveFormat} running={running} />
          <IconButton
            icon={ArrowLeftRight}
            aria-label="Toggle time format"
            size={16}
            onPress={toggleTimeFormat}
          />
        </div>

        <div className={styles.projectRow}>
          <Icon icon={Clapperboard} size={14} />
          <span className={styles.projectName}>{projectLabel}</span>
        </div>

        {currentEntry ? <BudgetLine entry={currentEntry} onEdit={() => setBudgetPath(currentEntry.path)} /> : null}

        <div className={styles.transport}>
          <Button
            variant="key"
            icon={running ? Pause : Play}
            iconFilled={running}
            onPress={running ? pause : start}
          >
            {running ? 'Pause' : 'Start'}
          </Button>
          <Button
            variant="outline"
            icon={RotateCcw}
            isDisabled={!selectedProject || running}
            onPress={requestReset}
          >
            Reset
          </Button>
        </div>
      </section>

      <section className={styles.listPanel} aria-label="Tracked projects">
        <div className={styles.listHeader}>
          <h2 className={styles.panelTitle}>Projects</h2>
          <SearchField
            aria-label="Search projects"
            placeholder="Search projects…"
            value={query}
            onChange={setQuery}
          />
        </div>

        {filteredProjects.length === 0 ? (
          store.projects.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="No projects tracked yet"
              hint="Open a project in After Effects and press Start."
              className={styles.empty}
            />
          ) : (
            <EmptyState icon={Search} title="No matches" className={styles.empty} />
          )
        ) : (
          <ListBox
            aria-label="Tracked projects"
            items={filteredProjects}
            selectionMode="single"
            selectionBehavior="replace"
            selectedKeys={selectedPath ? [selectedPath] : []}
            onSelectionChange={(keys) => {
              if (keys === 'all') return
              const [first] = keys
              setSelectedPath(first != null ? String(first) : null)
            }}
            className={styles.list}
            // La fila activa depende de currentProject, que no forma parte de `items`.
            dependencies={[currentProject?.path]}
          >
            {(project) => (
              <ListBoxItem
                id={project.path}
                textValue={project.title}
                onAction={() => void openProject(project.path)}
                className={styles.row}
              >
                <span className={styles.rowTitle}>{project.title}</span>
                <span className={styles.rowTime}>
                  {project.path === currentProject?.path ? (
                    <LiveRowTime baseSeconds={project.totalSeconds} />
                  ) : (
                    formatTime(project.totalSeconds)
                  )}
                </span>
              </ListBoxItem>
            )}
          </ListBox>
        )}

        <div className={styles.listActions}>
          <IconButton
            icon={Trash2}
            aria-label="Delete selected project"
            isDisabled={!selectedProject || running}
            onPress={requestDelete}
          />
          <IconButton icon={RefreshCw} aria-label="Refresh project data" onPress={() => void refresh()} />
        </div>
      </section>

      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
      <BudgetDialog
        entry={currentEntry}
        isOpen={budgetPath !== null && budgetPath === currentEntry?.path}
        onOpenChange={(open) => {
          if (!open) setBudgetPath(null)
        }}
        onSave={(seconds) => {
          if (budgetPath) setProjectBudget(budgetPath, seconds)
        }}
      />
    </div>
  )
}
