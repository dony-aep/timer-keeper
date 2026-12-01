import { useState, type ReactNode } from 'react'
import {
  ChartPie,
  CircleArrowUp,
  CircleCheck,
  CircleQuestionMark,
  Clapperboard,
  ExternalLink,
  Flag,
  FolderOpen,
  Hourglass,
  MousePointerClick,
  Moon,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Timer,
  type LucideIcon,
} from 'lucide-react'
import { IconButton, Button } from './Button'
import { PanelDialog } from './Modal'
import { Icon } from './Icon'
import { useCSInterface } from '../../hooks/useCSInterface'
import type { UpdateState } from '../../hooks/useUpdateCheck'
import { describeLastCheck } from '../../lib/updates'
import { useToasts } from '../toast/ToastProvider'
import styles from './HelpModal.module.css'

const DOC_URL = 'https://toolsbydonyaep.vercel.app/extension/timer-keeper'

interface UpdateProps {
  updates: UpdateState
  onCheck: () => void
  onOpenRelease: (url: string) => void
}

function Row({ icon, term, children }: { icon: LucideIcon; term: string; children: ReactNode }) {
  return (
    <li className={styles.row}>
      <span className={styles.rowIcon}>
        <Icon icon={icon} size={15} />
      </span>
      <div className={styles.rowText}>
        <p className={styles.term}>{term}</p>
        <p className={styles.desc}>{children}</p>
      </div>
    </li>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.heading}>{title}</h3>
      <ul className={styles.rows}>{children}</ul>
    </section>
  )
}

function VersionCard({ updates, onCheck, onOpenRelease }: UpdateProps) {
  const { status, update, lastCheckedAt } = updates
  const detail =
    status === 'update' && update
      ? `Version ${update.version} is available.`
      : status === 'checking'
        ? 'Checking for updates…'
        : lastCheckedAt
          ? `Up to date. Checked ${describeLastCheck(lastCheckedAt)}.`
          : 'Not checked yet.'

  return (
    <div className={styles.versionCard}>
      <Icon
        icon={status === 'update' ? CircleArrowUp : status === 'up-to-date' ? CircleCheck : Timer}
        size={18}
        className={styles.versionIcon}
      />
      <div className={styles.rowText}>
        <p className={styles.term}>Timer Keeper v{__APP_VERSION__}</p>
        <p className={styles.desc}>{detail}</p>
        <div className={styles.versionAction}>
          {status === 'update' && update ? (
            <Button variant="key" onPress={() => onOpenRelease(update.url)}>
              Update v{update.version}
            </Button>
          ) : (
            <Button variant="outline" icon={RefreshCw} isDisabled={status === 'checking'} onPress={onCheck}>
              Check now
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function HelpContent(props: UpdateProps) {
  const cep = useCSInterface()
  const { push } = useToasts()

  const openDataFolder = async () => {
    const raw = await cep.evalTS('getDataFolderPath()')
    if (!raw || raw === 'false') {
      push('Could not access the data folder location.', 'error')
      return
    }
    cep.openURL('file:///' + raw.replace(/\\/g, '/'))
    push('Opening data folder location…', 'success')
  }

  return (
    <>
      <VersionCard {...props} />

      <Section title="Tracking time">
        <Row icon={Play} term="Start and Pause">
          Times the project that is open in After Effects. Save it first: an untitled project
          can’t be tracked.
        </Row>
        <Row icon={Clapperboard} term="Switching projects">
          Open another project and the timer follows. It keeps running if that project already
          has time; otherwise it waits for Start.
        </Row>
        <Row icon={Flag} term="Time budget">
          Set it under the project name: hours for the whole project, counting what is already
          tracked, or hours to add on top of it. When it runs out, After Effects shows an alert,
          even with the panel hidden. The panel menu can also save the project at that moment.
        </Row>
        <Row icon={Moon} term="Auto-pause when idle">
          In the panel menu. After 5 to 30 minutes without keyboard or mouse, the timer pauses
          and takes that time off. Off by default.
        </Row>
        <Row icon={Save} term="Saving">
          Every 30 seconds, and whenever you pause, switch projects or close the panel.
        </Row>
      </Section>

      <Section title="Projects">
        <Row icon={MousePointerClick} term="Double-click">
          Opens the project in After Effects.
        </Row>
        <Row icon={RotateCcw} term="Reset and Delete">
          Reset sets the selected project to zero; Delete removes it from the list. Both need
          the timer paused and can’t be undone.
        </Row>
        <Row icon={RefreshCw} term="Refresh">
          Pauses the timer and reloads your data from disk.
        </Row>
      </Section>

      <Section title="Dashboard">
        <Row icon={Hourglass} term="Total and Today">
          Today starts again at midnight.
        </Row>
        <Row icon={ChartPie} term="Project colors">
          Click a project’s square in the donut legend to pick its color.
        </Row>
      </Section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Your data</h3>
        <p className={styles.desc}>
          Saved in <code className={styles.path}>Documents/Adobe/TimerData/timerData.json</code>.
          The previous save is kept next to it as <code className={styles.path}>timerData.bak.json</code>.
        </p>
        <Button variant="outline" icon={FolderOpen} onPress={() => void openDataFolder()}>
          Open data folder
        </Button>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Documentation</h3>
        <p className={styles.desc}>The full guide is on the Timer Keeper website.</p>
        <Button variant="outline" icon={ExternalLink} onPress={() => cep.openURL(DOC_URL)}>
          Open documentation
        </Button>
      </section>
    </>
  )
}

export function HelpModal(props: UpdateProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <IconButton icon={CircleQuestionMark} aria-label="Help" onPress={() => setIsOpen(true)} />
      <PanelDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="Help"
      >
        {() => <HelpContent {...props} />}
      </PanelDialog>
    </>
  )
}
