import type { LucideIcon } from 'lucide-react'
import { Icon } from './Icon'
import styles from './EmptyState.module.css'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  /** Qué hacer para que aparezca contenido. */
  hint?: string
  /** El contenedor decide tamaño y borde. */
  className?: string
}

export function EmptyState({ icon, title, hint, className }: EmptyStateProps) {
  const classes = [styles.empty]
  if (className) classes.push(className)
  return (
    <div className={classes.join(' ')}>
      <Icon icon={icon} size={22} className={styles.icon} />
      <p className={styles.title}>{title}</p>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}
