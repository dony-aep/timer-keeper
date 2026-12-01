import { useCallback, useEffect, useRef, useState } from 'react'
import {
  checkForUpdate,
  readCachedUpdate,
  readLastCheckedAt,
  type UpdateCheckResult,
  type UpdateInfo,
} from '../lib/updates'

/** 'unknown': nunca se ha completado un chequeo en este equipo. */
export type UpdateStatus = 'unknown' | 'checking' | 'up-to-date' | 'update'

export interface UpdateState {
  status: UpdateStatus
  update: UpdateInfo | null
  lastCheckedAt: number | null
  checkNow: () => Promise<UpdateCheckResult>
}

/**
 * Panel-side update awareness. On mount it surfaces whatever the last
 * successful check found (instant and offline-safe), then refreshes from the
 * GitHub API if the daily throttle allows. `checkNow` is the manual check —
 * it bypasses the throttle and returns the outcome so the caller can toast it.
 */
export function useUpdateCheck(): UpdateState {
  const [update, setUpdate] = useState<UpdateInfo | null>(() => readCachedUpdate())
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(() => readLastCheckedAt())
  const [checking, setChecking] = useState(false)
  const startedRef = useRef(false)

  const apply = useCallback((result: UpdateCheckResult) => {
    if (result.status === 'update') setUpdate(result.update)
    else if (result.status === 'up-to-date') setUpdate(null)
    // 'skipped' / 'error': keep whatever the cache said
    setLastCheckedAt(readLastCheckedAt())
  }, [])

  useEffect(() => {
    if (startedRef.current) return // StrictMode double-invoke guard
    startedRef.current = true
    void checkForUpdate(false).then(apply)
  }, [apply])

  const checkNow = useCallback(async (): Promise<UpdateCheckResult> => {
    setChecking(true)
    try {
      const result = await checkForUpdate(true)
      apply(result)
      return result
    } finally {
      setChecking(false)
    }
  }, [apply])

  const status: UpdateStatus = update
    ? 'update'
    : checking
      ? 'checking'
      : lastCheckedAt
        ? 'up-to-date'
        : 'unknown'

  return { status, update, lastCheckedAt, checkNow }
}
