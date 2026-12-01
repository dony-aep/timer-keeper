import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Button as AriaButton } from 'react-aria-components'
import { useTimer, type NoticeKind } from '../../context/TimerContext'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/iconNames'
import styles from './Toast.module.css'

const EXIT_MS = 220
const MAX_VISIBLE = 4

/* Auto-dismiss: scaled to reading time instead of a flat delay. */
const MIN_DISMISS_MS = 8000
const MAX_DISMISS_MS = 20000
const MS_PER_CHAR = 70 // unhurried reading pace, with time to reach the toast
const SEVERITY_FACTOR = 1.3 // warnings/errors linger a little longer

function autoDismissDelay(message: string, kind: NoticeKind): number {
  const base = Math.min(Math.max(MIN_DISMISS_MS, message.length * MS_PER_CHAR), MAX_DISMISS_MS)
  return kind === 'warning' || kind === 'error' ? Math.round(base * SEVERITY_FACTOR) : base
}

/** Monochrome vocabulary: state is icon + luminance, never hue. */
const KIND_ICON: Record<NoticeKind, IconName> = {
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
  info: 'info',
}

interface ToastItem {
  id: number
  message: string
  kind: NoticeKind
  leaving: boolean
}

interface ToastContextValue {
  push: (message: string, kind?: NoticeKind) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToasts(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToasts must be used within a ToastProvider')
  return ctx
}

/**
 * Bridges TimerContext notices into the toast stack. A ref guards against
 * duplicate pushes from StrictMode's double-invoked effects — the v3 panel
 * had a double-listener bug on the close button; this system attaches every
 * handler exactly once through React.
 */
function NoticeBridge() {
  const { notice, clearNotice } = useTimer()
  const { push } = useToasts()
  const lastRef = useRef<unknown>(null)

  useEffect(() => {
    if (!notice || lastRef.current === notice) return
    lastRef.current = notice
    push(notice.message, notice.kind)
    clearNotice()
  }, [notice, push, clearNotice])

  return null
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const idRef = useRef(0)
  const timersRef = useRef(new Map<number, number>())

  const remove = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      const pending = timersRef.current.get(id)
      if (pending !== undefined) {
        window.clearTimeout(pending)
        timersRef.current.delete(id)
      }
      setToasts((list) =>
        list.map((t) => (t.id === id && !t.leaving ? { ...t, leaving: true } : t)),
      )
      window.setTimeout(() => remove(id), EXIT_MS)
    },
    [remove],
  )

  const push = useCallback(
    (message: string, kind: NoticeKind = 'info') => {
      const id = ++idRef.current
      setToasts((list) => {
        const next = [...list, { id, message, kind, leaving: false }]
        // Cap the stack: silently drop the oldest.
        return next.length > MAX_VISIBLE ? next.slice(next.length - MAX_VISIBLE) : next
      })
      timersRef.current.set(
        id,
        window.setTimeout(() => dismiss(id), autoDismissDelay(message, kind)),
      )
    },
    [dismiss],
  )

  /** Pointer entered a toast: hold it open while it's being read. */
  const hold = useCallback((id: number) => {
    const pending = timersRef.current.get(id)
    if (pending !== undefined) {
      window.clearTimeout(pending)
      timersRef.current.delete(id)
    }
  }, [])

  /** Pointer left: the countdown starts over from the full delay. */
  const resume = useCallback(
    (toast: ToastItem) => {
      if (toast.leaving || timersRef.current.has(toast.id)) return
      timersRef.current.set(
        toast.id,
        window.setTimeout(() => dismiss(toast.id), autoDismissDelay(toast.message, toast.kind)),
      )
    },
    [dismiss],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      timers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ push }}>
      <NoticeBridge />
      {children}
      {/* top-layer: react-aria no lo trata como fuera de un modal abierto (clics, foco y
          aria-hidden). Sin él, la X de un toast cerraba el modal de debajo. */}
      <div className={styles.viewport} aria-live="polite" aria-label="Notifications" data-react-aria-top-layer>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.kind === 'error' ? 'alert' : 'status'}
            className={[
              styles.toast,
              styles[toast.kind],
              toast.leaving ? styles.leaving : '',
            ].join(' ')}
            onMouseEnter={() => hold(toast.id)}
            onMouseLeave={() => resume(toast)}
          >
            <Icon
              name={KIND_ICON[toast.kind]}
              size={17}
              filled={toast.kind === 'error' || toast.kind === 'warning'}
              className={styles.kindIcon}
            />
            <p className={styles.message}>{toast.message}</p>
            <AriaButton
              className={styles.close}
              aria-label="Dismiss notification"
              onPress={() => dismiss(toast.id)}
            >
              <Icon name="close" size={14} />
            </AriaButton>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
