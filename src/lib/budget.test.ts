import { describe, it, expect } from 'vitest'
import type { ProjectEntry } from '../types/data'
import { budgetInputSeconds, budgetStatus } from './budget'

const entry = (totalSeconds: number, budgetSeconds?: number): ProjectEntry => ({
  path: 'C:\\p\\A.aep',
  title: 'A.aep',
  totalSeconds,
  daily: {},
  ...(budgetSeconds ? { budget: { seconds: budgetSeconds, notified: false } } : {}),
})

describe('budgetStatus', () => {
  it('is null without a budget', () => {
    expect(budgetStatus(entry(100), 0)).toBeNull()
    expect(budgetStatus(undefined, 0)).toBeNull()
  })

  it('adds the unflushed seconds to the project total', () => {
    expect(budgetStatus(entry(5 * 3600, 20 * 3600), 30.6)).toEqual({
      budgetSeconds: 20 * 3600,
      spentSeconds: 5 * 3600 + 30,
      remainingSeconds: 15 * 3600 - 30,
      fraction: (5 * 3600 + 30) / (20 * 3600),
    })
  })

  it('goes negative past the budget but caps the bar at full', () => {
    const s = budgetStatus(entry(3700, 3600), 0)
    expect(s?.remainingSeconds).toBe(-100)
    expect(s?.fraction).toBe(1)
  })
})

describe('budgetInputSeconds', () => {
  it('converts hours and minutes', () => {
    expect(budgetInputSeconds(20, 0)).toBe(72000)
    expect(budgetInputSeconds(0, 1)).toBe(60)
    expect(budgetInputSeconds(1.9, 30.5)).toBe(5400)
  })

  it('is null when nothing is entered or values are invalid', () => {
    expect(budgetInputSeconds(0, 0)).toBeNull()
    expect(budgetInputSeconds(Number.NaN, -5)).toBeNull()
  })
})
