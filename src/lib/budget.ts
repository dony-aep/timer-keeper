/**
 * Presupuesto de horas por proyecto: lo que se muestra y qué pasa al llegar.
 * El dato vive en `ProjectEntry.budget` (store.ts); aquí solo hay lógica pura.
 */

import type { ProjectEntry } from '../types/data'

export type BudgetAction = 'alert' | 'alert-save'

const BUDGET_ACTION_KEY = 'tk.budgetAction'

export function readBudgetAction(): BudgetAction {
  try {
    return localStorage.getItem(BUDGET_ACTION_KEY) === 'alert-save' ? 'alert-save' : 'alert'
  } catch {
    return 'alert'
  }
}

export function writeBudgetAction(action: BudgetAction): void {
  try {
    if (action === 'alert-save') localStorage.setItem(BUDGET_ACTION_KEY, action)
    else localStorage.removeItem(BUDGET_ACTION_KEY)
  } catch {
    /* sin almacenamiento: el ajuste dura hasta recargar el panel */
  }
}

export interface BudgetStatus {
  budgetSeconds: number
  spentSeconds: number
  /** Negativo cuando ya se pasó. */
  remainingSeconds: number
  /** 0..1, tope en 1 aunque se haya pasado. */
  fraction: number
}

export function budgetStatus(entry: ProjectEntry | undefined, unflushedSeconds: number): BudgetStatus | null {
  const budget = entry?.budget
  if (!entry || !budget) return null
  const spentSeconds = Math.floor(entry.totalSeconds + unflushedSeconds)
  return {
    budgetSeconds: budget.seconds,
    spentSeconds,
    remainingSeconds: budget.seconds - spentSeconds,
    fraction: Math.min(1, spentSeconds / budget.seconds),
  }
}

/** Horas y minutos del diálogo a segundos; null si no suman nada. */
export function budgetInputSeconds(hours: number, minutes: number): number | null {
  const h = isFinite(hours) ? Math.max(0, Math.floor(hours)) : 0
  const m = isFinite(minutes) ? Math.max(0, Math.floor(minutes)) : 0
  const seconds = h * 3600 + m * 60
  return seconds > 0 ? seconds : null
}
