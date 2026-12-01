/**
 * Pure store logic. No CEP / DOM dependencies — every function is deterministic and
 * immutable (returns a new StoreV2 rather than mutating its input), which keeps it
 * safe to drive from React state and easy to unit-test.
 */

import type { ProjectBudget, ProjectEntry, StoreV2 } from '../types/data'
import { parseFormattedTime } from './time'

/** Where a parsed store originated, so the caller can decide whether to back up + rewrite. */
export type MigrationSource = 'v2' | 'v1' | 'legacy' | 'empty'

export interface ParseResult {
  store: StoreV2
  migratedFrom: MigrationSource
  /** True only when the raw input was present but could not be parsed as JSON. */
  error?: boolean
}

/** Replace `%20` sequences (legacy AE path encoding) with real spaces. */
export function sanitizePath(path: string): string {
  return typeof path === 'string' ? path.replace(/%20/g, ' ') : ''
}

/**
 * `File.name` en ExtendScript llega codificado como URI («Animaci%C3%B3n.aep»). Un `%`
 * que no forma una secuencia válida deja el nombre tal cual.
 */
export function decodeFileName(name: string): string {
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

/** Extract the final path segment (file name) from a path using either separator. */
export function basename(path: string): string {
  const clean = sanitizePath(path)
  const parts = clean.split(/[\\/]/)
  return parts[parts.length - 1] || clean
}

/** An empty v2 store. */
function emptyStore(): StoreV2 {
  return { version: 2, projects: [] }
}

function emptyResult(error?: boolean): ParseResult {
  const result: ParseResult = { store: emptyStore(), migratedFrom: 'empty' }
  if (error) result.error = true
  return result
}

/** Coerce a value into a finite, non-negative number (fallback 0). */
function toNonNegNumber(value: unknown): number {
  const n = Number(value)
  return isFinite(n) && n > 0 ? n : 0
}

/** Sanitize a `daily` map: keep only string keys with finite, non-negative numeric values. */
function sanitizeDaily(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (raw && typeof raw === 'object') {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      const n = Number(value)
      if (isFinite(n) && n >= 0) out[key] = n
    }
  }
  return out
}

// El color termina en un atributo style: solo se acepta hex para que el archivo no pueda
// inyectar otra cosa.
function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
}

function sanitizeBudget(raw: unknown): ProjectBudget | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const b = raw as Record<string, unknown>
  const seconds = toNonNegNumber(b.seconds)
  if (!(seconds > 0)) return undefined
  return { seconds, notified: b.notified === true }
}

/** Pass a v2 projects array through, sanitizing each entry. */
function sanitizeV2(projectsRaw: unknown[]): StoreV2 {
  const projects: ProjectEntry[] = []
  for (const item of projectsRaw) {
    if (!item || typeof item !== 'object') continue
    const p = item as Record<string, unknown>
    if (typeof p.path !== 'string' || p.path.trim() === '') continue
    const path = p.path
    let title = typeof p.title === 'string' && p.title.trim() !== '' ? p.title : basename(path)
    // Hasta la 4.2.0 el título se guardaba codificado. Solo se repara si decodificado da el
    // nombre del archivo: así no se toca un título que lleve un % de verdad.
    const decoded = decodeFileName(title)
    if (decoded !== title && decoded === basename(path)) title = decoded
    const entry: ProjectEntry = {
      path,
      title,
      totalSeconds: toNonNegNumber(p.totalSeconds),
      daily: sanitizeDaily(p.daily),
    }
    if (isHexColor(p.color)) entry.color = p.color.toLowerCase()
    const budget = sanitizeBudget(p.budget)
    if (budget) entry.budget = budget
    projects.push(entry)
  }
  return { version: 2, projects }
}

/** Migrate a v1 `{ Projects: [{ title, time, path }] }` payload. `time` may be "HH:MM:SS" or a number. */
function migrateV1(projectsRaw: unknown[]): StoreV2 {
  const projects: ProjectEntry[] = []
  for (const item of projectsRaw) {
    if (!item || typeof item !== 'object') continue
    const p = item as Record<string, unknown>
    if (typeof p.path !== 'string' || p.path.trim() === '') continue
    const path = sanitizePath(p.path)

    let total = 0
    if (typeof p.time === 'string') total = parseFormattedTime(p.time)
    else if (typeof p.time === 'number') total = Math.max(0, Math.floor(p.time))

    const title = typeof p.title === 'string' && p.title.trim() !== '' ? p.title : basename(path)
    projects.push({ path, title, totalSeconds: total, daily: {} })
  }
  return { version: 2, projects }
}

/** Migrate a legacy `{ "<path>": seconds }` map. */
function migrateLegacy(obj: Record<string, unknown>): StoreV2 {
  const projects: ProjectEntry[] = []
  for (const [rawPath, value] of Object.entries(obj)) {
    if (typeof value !== 'number' || !isFinite(value)) continue
    const path = sanitizePath(rawPath)
    if (path.trim() === '') continue
    projects.push({
      path,
      title: basename(path),
      totalSeconds: Math.max(0, Math.floor(value)),
      daily: {},
    })
  }
  return { version: 2, projects }
}

/**
 * Parse raw JSON (as returned by the host `loadData()`) into a v2 store, detecting the
 * source format. Corrupt JSON yields an empty store flagged with `error: true`;
 * empty / `"{}"` / `"false"` inputs yield an empty store with `migratedFrom: 'empty'`.
 */
export function parseStore(raw: string | null | undefined): ParseResult {
  if (raw == null) return emptyResult()
  const trimmed = String(raw).trim()
  if (trimmed === '' || trimmed === 'false' || trimmed === '{}') return emptyResult()

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    return emptyResult(true)
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyResult()
  const obj = parsed as Record<string, unknown>

  // v2: explicit version + projects array.
  if (obj.version === 2 && Array.isArray(obj.projects)) {
    return { store: sanitizeV2(obj.projects), migratedFrom: 'v2' }
  }

  // v1: { Projects: [...] }.
  if (Array.isArray(obj.Projects)) {
    return { store: migrateV1(obj.Projects), migratedFrom: 'v1' }
  }

  // legacy: { "<path>": seconds }.
  const legacy = migrateLegacy(obj)
  if (legacy.projects.length > 0) return { store: legacy, migratedFrom: 'legacy' }

  // Unrecognized object shape with nothing usable.
  return emptyResult()
}

/** Serialize a store to pretty JSON (4-space indent), matching v3's on-disk style. */
export function serializeStore(store: StoreV2): string {
  return JSON.stringify(store, null, 4)
}

/**
 * Ensure a project exists for `path`. If it exists, its title is refreshed when a
 * non-empty `title` is provided and differs; otherwise the store is returned unchanged.
 */
export function upsertProject(store: StoreV2, path: string, title?: string): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  if (idx >= 0) {
    const existing = store.projects[idx]
    if (title && title.trim() !== '' && title !== existing.title) {
      const projects = store.projects.slice()
      projects[idx] = { ...existing, title }
      return { version: 2, projects }
    }
    return store
  }
  const entry: ProjectEntry = {
    path,
    title: title && title.trim() !== '' ? title : basename(path),
    totalSeconds: 0,
    daily: {},
  }
  return { version: 2, projects: [...store.projects, entry] }
}

/**
 * Credit `seconds` to a project's total and to its `day` bucket, creating the project
 * if necessary. A non-positive `seconds` is a no-op beyond ensuring the entry exists.
 */
export function creditTime(
  store: StoreV2,
  path: string,
  title: string,
  seconds: number,
  day: string,
): StoreV2 {
  if (!(seconds > 0) || !isFinite(seconds)) {
    return upsertProject(store, path, title)
  }
  const idx = store.projects.findIndex((p) => p.path === path)
  const projects = store.projects.slice()
  if (idx >= 0) {
    const e = projects[idx]
    projects[idx] = {
      ...e,
      totalSeconds: e.totalSeconds + seconds,
      daily: { ...e.daily, [day]: (e.daily[day] || 0) + seconds },
    }
  } else {
    projects.push({
      path,
      title: title && title.trim() !== '' ? title : basename(path),
      totalSeconds: seconds,
      daily: { [day]: seconds },
    })
  }
  return { version: 2, projects }
}

/**
 * Reset a project's accumulated time (total + all daily buckets) to zero, keeping the entry.
 * El presupuesto se conserva y vuelve a avisar, porque el proyecto empieza de cero.
 */
export function resetProject(store: StoreV2, path: string): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  if (idx < 0) return store
  const projects = store.projects.slice()
  const entry = projects[idx]
  projects[idx] = { ...entry, totalSeconds: 0, daily: {} }
  if (entry.budget) projects[idx].budget = { ...entry.budget, notified: false }
  return { version: 2, projects }
}

/**
 * Descuenta segundos ya acreditados, por día (lo usa la pausa por inactividad). Solo resta
 * lo que ese día tenía, así que el total nunca baja más de lo que se quitó de verdad.
 * Si el aviso del presupuesto saltó con tiempo que ahora se quita, vuelve a quedar activo.
 */
export function removeTime(store: StoreV2, path: string, perDay: Record<string, number>): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  if (idx < 0) return store
  const entry = store.projects[idx]
  const daily = { ...entry.daily }
  let removed = 0
  for (const [day, seconds] of Object.entries(perDay)) {
    const had = daily[day] ?? 0
    const take = Math.min(had, Math.max(0, seconds))
    if (take <= 0) continue
    removed += take
    const left = roundMs(had - take)
    if (left > 0) daily[day] = left
    else delete daily[day]
  }
  if (removed === 0) return store
  const projects = store.projects.slice()
  const total = Math.max(0, roundMs(entry.totalSeconds - removed))
  projects[idx] = { ...entry, daily, totalSeconds: total }
  if (entry.budget?.notified && total < entry.budget.seconds) {
    projects[idx].budget = { ...entry.budget, notified: false }
  }
  return { version: 2, projects }
}

/** Set a project's color ("#rrggbb"), or clear it with null. Invalid colors are ignored. */
export function setProjectColor(store: StoreV2, path: string, color: string | null): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  if (idx < 0 || (color !== null && !isHexColor(color))) return store
  const { color: _previous, ...rest } = store.projects[idx]
  const projects = store.projects.slice()
  projects[idx] = color === null ? rest : { ...rest, color: color.toLowerCase() }
  return { version: 2, projects }
}

/**
 * Fija el presupuesto en segundos totales del proyecto, o lo quita con null. Uno que ya
 * está superado al fijarlo cuenta como avisado: no tiene sentido saltar en ese momento.
 */
export function setProjectBudget(store: StoreV2, path: string, seconds: number | null): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  if (idx < 0 || (seconds !== null && !(seconds > 0 && isFinite(seconds)))) return store
  const { budget: _previous, ...rest } = store.projects[idx]
  const projects = store.projects.slice()
  if (seconds === null) {
    projects[idx] = rest
  } else {
    const total = Math.round(seconds)
    projects[idx] = { ...rest, budget: { seconds: total, notified: rest.totalSeconds >= total } }
  }
  return { version: 2, projects }
}

export function markBudgetNotified(store: StoreV2, path: string): StoreV2 {
  const idx = store.projects.findIndex((p) => p.path === path)
  const budget = idx >= 0 ? store.projects[idx].budget : undefined
  if (!budget || budget.notified) return store
  const projects = store.projects.slice()
  projects[idx] = { ...projects[idx], budget: { ...budget, notified: true } }
  return { version: 2, projects }
}

/**
 * True la primera vez que el proyecto llega a su presupuesto. `unflushedSeconds` es lo
 * contado que todavía no se volcó al almacén (se vuelca cada 30 s).
 */
export function isBudgetJustReached(entry: ProjectEntry | undefined, unflushedSeconds: number): boolean {
  const budget = entry?.budget
  return !!budget && !budget.notified && entry.totalSeconds + unflushedSeconds >= budget.seconds
}

/** Remove a project entirely. */
export function removeProject(store: StoreV2, path: string): StoreV2 {
  const projects = store.projects.filter((p) => p.path !== path)
  if (projects.length === store.projects.length) return store
  return { version: 2, projects }
}

/** Sum of all projects' total seconds. */
export function totalSeconds(store: StoreV2): number {
  return store.projects.reduce((sum, p) => sum + (p.totalSeconds || 0), 0)
}

/** Sum of all projects' seconds for a given day key. */
export function todaySeconds(store: StoreV2, day: string): number {
  return store.projects.reduce((sum, p) => sum + (p.daily[day] || 0), 0)
}

/** Accumulated seconds for a single project (0 if unknown). */
export function projectTotal(store: StoreV2, path: string): number {
  const p = store.projects.find((entry) => entry.path === path)
  return p ? p.totalSeconds : 0
}

/** Segundos contados y todavía sin volcar al almacén, por día local ("YYYY-MM-DD"). */
export type PendingTime = Record<string, number>

export function addPending(pending: PendingTime, day: string, seconds: number): PendingTime {
  if (!(seconds > 0) || !isFinite(seconds)) return pending
  return { ...pending, [day]: (pending[day] || 0) + seconds }
}

export function pendingTotal(pending: PendingTime): number {
  return Object.values(pending).reduce((sum, seconds) => sum + seconds, 0)
}

/** Vuelca el tiempo pendiente al proyecto, respetando el día en que se contó cada segundo. */
export function applyPending(
  store: StoreV2,
  path: string,
  title: string,
  pending: PendingTime,
): StoreV2 {
  let next = store
  for (const [day, seconds] of Object.entries(pending)) {
    next = creditTime(next, path, title, seconds, day)
  }
  return next
}

// Evita restos de coma flotante (p. ej. 5e-17 s) al restar la base en una fusión.
function roundMs(seconds: number): number {
  return Math.round(seconds * 1000) / 1000
}

function mergeEntry(base: ProjectEntry | undefined, ours: ProjectEntry, disk: ProjectEntry): ProjectEntry {
  const days = new Set([
    ...Object.keys(ours.daily),
    ...Object.keys(disk.daily),
    ...Object.keys(base?.daily ?? {}),
  ])
  const daily: Record<string, number> = {}
  for (const day of days) {
    const seconds = roundMs((disk.daily[day] ?? 0) + (ours.daily[day] ?? 0) - (base?.daily[day] ?? 0))
    if (seconds > 0) daily[day] = seconds
  }
  const merged: ProjectEntry = {
    path: disk.path,
    title: base && ours.title !== base.title ? ours.title : disk.title,
    totalSeconds: Math.max(0, roundMs(disk.totalSeconds + ours.totalSeconds - (base?.totalSeconds ?? 0))),
    daily,
  }
  const color = base && ours.color !== base.color ? ours.color : disk.color
  if (color) merged.color = color
  const budget = base && !sameBudget(ours.budget, base.budget) ? ours.budget : disk.budget
  if (budget) merged.budget = budget
  return merged
}

function sameBudget(a: ProjectBudget | undefined, b: ProjectBudget | undefined): boolean {
  return a?.seconds === b?.seconds && a?.notified === b?.notified
}

/**
 * Lo que el panel debe tener en memoria tras un guardado que fusionó: `merged` más lo que
 * cambió desde que se mandó `saved`. Hay que adoptarlo siempre: el siguiente guardado ve
 * el archivo tal como lo dejó este y ya no fusiona, así que escribiría el almacén de antes
 * y borraría lo que añadió la otra instancia.
 */
export function rebaseOnMerged(saved: StoreV2, current: StoreV2, merged: StoreV2): StoreV2 {
  return current === saved ? merged : mergeStores(saved, current, merged)
}

/**
 * Fusión a tres bandas para dos instancias de After Effects que escriben el mismo archivo:
 * `base` es lo que había en disco cuando esta instancia cargó o guardó por última vez,
 * `ours` lo que tiene ahora y `disk` lo que otra instancia escribió después. Se suma lo que
 * añadió cada una desde `base`. Un proyecto borrado por una instancia desaparece salvo que
 * la otra le haya sumado tiempo después.
 */
export function mergeStores(base: StoreV2, ours: StoreV2, disk: StoreV2): StoreV2 {
  const byPath = (store: StoreV2) => new Map(store.projects.map((p) => [p.path, p]))
  const baseByPath = byPath(base)
  const oursByPath = byPath(ours)
  const diskByPath = byPath(disk)
  const projects: ProjectEntry[] = []

  for (const d of disk.projects) {
    const b = baseByPath.get(d.path)
    const o = oursByPath.get(d.path)
    if (o) projects.push(mergeEntry(b, o, d))
    else if (!b || d.totalSeconds !== b.totalSeconds) projects.push(d)
  }
  for (const o of ours.projects) {
    if (diskByPath.has(o.path)) continue
    const b = baseByPath.get(o.path)
    if (!b || o.totalSeconds !== b.totalSeconds) projects.push(o)
  }
  return { version: 2, projects }
}
