// Decides what to do with the plan data in this browser when someone signs in,
// and tracks whose data is stored locally so one person's data never leaks into
// another person's account on a shared computer.
import { initialData, pickData, type PlanData } from '../store/usePlanStore'

export const META_KEY = 'money-plan-meta'

export interface LocalMeta {
  owner: string | null // user id the local data belongs to; null = saved before accounts existed
  dirtyAt: string | null // ISO time of the last change not yet saved to the account
}

export function readMeta(): LocalMeta {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) ?? 'null') as Partial<LocalMeta> | null
    return { owner: m?.owner ?? null, dirtyAt: m?.dirtyAt ?? null }
  } catch {
    return { owner: null, dirtyAt: null }
  }
}

export function writeMeta(meta: LocalMeta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta))
}

/** True if the data differs from a brand-new plan (i.e. the person entered something). */
export function hasUserData(data: PlanData): boolean {
  return JSON.stringify(pickData(data)) !== JSON.stringify(pickData(initialData()))
}

export type LoginDecision =
  | 'use-remote' // load the account's saved data
  | 'upload-local' // this browser has newer, unsaved changes by the same user
  | 'offer-import' // data from before accounts existed: ask before importing
  | 'start-fresh' // nothing to keep: start with a default plan

export function decideOnLogin(input: {
  userId: string
  remote: { updatedAt: string } | null
  meta: LocalMeta
  localHasData: boolean
}): LoginDecision {
  const { userId, remote, meta, localHasData } = input
  const sameUser = meta.owner === userId
  // Compare as dates: the database and the browser format timestamps differently.
  if (sameUser && meta.dirtyAt && (!remote || Date.parse(meta.dirtyAt) > Date.parse(remote.updatedAt))) return 'upload-local'
  if (remote) return 'use-remote'
  if (sameUser && localHasData) return 'upload-local'
  if (meta.owner === null && localHasData) return 'offer-import'
  return 'start-fresh'
}
