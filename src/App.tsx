import { useCallback, useEffect } from 'react'
import { Tabs, TabList, Tab, TabPanel } from 'react-aria-components'
import { ChartLine, Timer } from 'lucide-react'
import { useCSInterface } from './hooks/useCSInterface'
import { useUpdateCheck } from './hooks/useUpdateCheck'
import { useToasts } from './components/toast/ToastProvider'
import { useTimer } from './context/TimerContext'
import { IDLE_OPTIONS_MINUTES } from './lib/idle'
import type { BudgetAction } from './lib/budget'
import { TimerTab } from './components/tabs/TimerTab'
import { DashboardTab } from './components/tabs/DashboardTab'
import { HelpModal } from './components/ui/HelpModal'
import { Icon } from './components/ui/Icon'
import { VersionStatus } from './components/ui/VersionStatus'
import styles from './App.module.css'

const DOC_URL = 'https://toolsbydonyaep.vercel.app/extension/timer-keeper'

const TABS = [
  { id: 'timer', label: 'Timer', icon: Timer, Panel: TimerTab },
  { id: 'dashboard', label: 'Dashboard', icon: ChartLine, Panel: DashboardTab },
] as const

export function App() {
  const { openURL, setPanelFlyout, addEventListener, removeEventListener } = useCSInterface()
  const updates = useUpdateCheck()
  const { checkNow } = updates
  const { push } = useToasts()
  const { idleThreshold, setIdleThreshold, budgetAction, setBudgetAction } = useTimer()

  const runManualCheck = useCallback(() => {
    void checkNow().then((result) => {
      if (result.status === 'update') {
        push(`Timer Keeper v${result.update.version} is available.`, 'info')
      } else if (result.status === 'up-to-date') {
        push(`You're on the latest version (v${__APP_VERSION__}).`, 'success')
      } else {
        push("Couldn't check for updates. Please try again later.", 'warning')
      }
    })
  }, [checkNow, push])

  useEffect(() => {
    const version = `v${__APP_VERSION__}`
    const budgetItem = (action: BudgetAction, label: string) =>
      `<MenuItem Id="budget:${action}" Label="${label}" Enabled="true" Checkable="true" Checked="${budgetAction === action}"/>`
    const idleItem = (seconds: number, label: string) =>
      `<MenuItem Id="idle:${seconds}" Label="${label}" Enabled="true" Checkable="true" Checked="${idleThreshold === seconds}"/>`
    setPanelFlyout(
      `<Menu>` +
        `<MenuItem Id="refreshPanel" Label="Refresh Timer Keeper ${version}" Enabled="true"/>` +
        `<MenuItem Id="separator" Label="---" Enabled="false"/>` +
        `<MenuItem Id="idleMenu" Label="Auto-pause when idle">` +
        idleItem(0, 'Off') +
        IDLE_OPTIONS_MINUTES.map((m) => idleItem(m * 60, `After ${m} min`)).join('') +
        `</MenuItem>` +
        `<MenuItem Id="budgetMenu" Label="When the time budget runs out">` +
        budgetItem('alert', 'Show an alert') +
        budgetItem('alert-save', 'Show an alert and save the project') +
        `</MenuItem>` +
        `<MenuItem Id="separator2" Label="---" Enabled="false"/>` +
        `<MenuItem Id="checkUpdates" Label="Check for Updates" Enabled="true"/>` +
        `<MenuItem Id="documentationLink" Label="Open Documentation" Enabled="true"/>` +
        `</Menu>`,
    )
    const handler = (event: CSEvent) => {
      const id = (event.data as unknown as { menuId: string }).menuId
      if (id.startsWith('idle:')) {
        const seconds = Number(id.slice('idle:'.length))
        setIdleThreshold(seconds)
        push(
          seconds > 0
            ? `The timer will pause after ${seconds / 60} min without activity.`
            : 'Auto-pause when idle is off.',
          'info',
        )
      } else if (id === 'budget:alert' || id === 'budget:alert-save') {
        const action: BudgetAction = id === 'budget:alert-save' ? 'alert-save' : 'alert'
        setBudgetAction(action)
        push(
          action === 'alert-save'
            ? 'When a time budget runs out, the project is saved and an alert opens.'
            : 'When a time budget runs out, an alert opens.',
          'info',
        )
      } else if (id === 'refreshPanel') location.reload()
      else if (id === 'documentationLink') openURL(DOC_URL)
      else if (id === 'checkUpdates') runManualCheck()
    }
    addEventListener('com.adobe.csxs.events.flyoutMenuClicked', handler)
    return () => removeEventListener('com.adobe.csxs.events.flyoutMenuClicked', handler)
  }, [openURL, setPanelFlyout, addEventListener, removeEventListener, runManualCheck, push, idleThreshold, setIdleThreshold, budgetAction, setBudgetAction])

  return (
    <div className={styles.app}>
      <Tabs className={styles.tabs} defaultSelectedKey="timer">
        <TabList className={styles.tabList} aria-label="Sections">
          {TABS.map((t) => (
            <Tab key={t.id} id={t.id} className={styles.tab}>
              <Icon icon={t.icon} size={16} />
              <span>{t.label}</span>
            </Tab>
          ))}
        </TabList>
        {TABS.map((t) => (
          <TabPanel key={t.id} id={t.id} className={styles.panel}>
            <t.Panel />
          </TabPanel>
        ))}
      </Tabs>

      <footer className={styles.footer}>
        <span className={styles.madeBy}>
          Made by{' '}
          <button className={styles.link} onClick={() => openURL('https://donyaep.vercel.app/')}>
            dony.
          </button>
        </span>
        <div className={styles.footerActions}>
          <VersionStatus updates={updates} onCheck={runManualCheck} onOpenRelease={openURL} />
          <HelpModal updates={updates} onCheck={runManualCheck} onOpenRelease={openURL} />
        </div>
      </footer>
    </div>
  )
}
