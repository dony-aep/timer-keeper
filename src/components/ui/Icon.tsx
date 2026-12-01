import type { LucideIcon } from 'lucide-react'
import styles from './Icon.module.css'

interface IconProps {
  icon: LucideIcon
  /** Lado en px. */
  size?: number
  /** Rellena el trazo con el color del texto (la tecla de transporte mientras cuenta). */
  filled?: boolean
  className?: string
}

/** Decorativo: el control que lo contiene lleva su propia etiqueta accesible. */
export function Icon({ icon: Glyph, size = 18, filled = false, className }: IconProps) {
  const classes = [styles.icon]
  if (filled) classes.push(styles.filled)
  if (className) classes.push(className)
  return <Glyph aria-hidden="true" size={size} strokeWidth={1.75} className={classes.join(' ')} />
}
