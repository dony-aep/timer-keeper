import { Icon } from './Icon'
import type { LucideIcon } from 'lucide-react'
import styles from './StatCard.module.css'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string
  /** Optional secondary line, e.g. a descriptive duration. */
  sublabel?: string
  /** Lectura principal: ocupa toda la fila en paneles estrechos y con cifra más grande. */
  primary?: boolean
}

/** A single instrument readout: icon, label, and a tabular numeral value. */
export function StatCard({ icon, label, value, sublabel, primary = false }: StatCardProps) {
  return (
    <div className={primary ? `${styles.card} ${styles.primary}` : styles.card}>
      <div className={styles.head}>
        <Icon icon={icon} size={16} className={styles.icon} />
        <span className={styles.label}>{label}</span>
      </div>
      <span className={styles.value}>{value}</span>
      {sublabel ? <span className={styles.sublabel}>{sublabel}</span> : null}
    </div>
  )
}
