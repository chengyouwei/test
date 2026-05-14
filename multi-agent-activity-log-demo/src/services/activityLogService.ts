import type { ActivityAction, ActivityLog } from '../types/activity'

const STORAGE_KEY = 'activity-log-demo:activities'

let nextActivityId = 0

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return String(error)
}

function getStorage(): Storage {
  try {
    if (!globalThis.localStorage) {
      throw new Error('localStorage is not available.')
    }

    return globalThis.localStorage
  } catch (error) {
    throw new Error(`Activity log storage is unavailable: ${getErrorMessage(error)}`)
  }
}

function readStoredActivities(): ActivityLog[] {
  const storage = getStorage()

  let rawActivities: string | null
  try {
    rawActivities = storage.getItem(STORAGE_KEY)
  } catch (error) {
    throw new Error(`Activity log storage is unavailable: ${getErrorMessage(error)}`)
  }

  if (!rawActivities) {
    return []
  }

  try {
    return JSON.parse(rawActivities) as ActivityLog[]
  } catch (error) {
    throw new Error(`Activity log data is invalid: ${getErrorMessage(error)}`)
  }
}

function writeStoredActivities(activities: ActivityLog[]): void {
  const storage = getStorage()

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(activities))
  } catch (error) {
    throw new Error(`Activity log storage is unavailable: ${getErrorMessage(error)}`)
  }
}

function createActivityId(): string {
  nextActivityId += 1
  return `activity-${Date.now()}-${nextActivityId}`
}

export function addActivity(action: ActivityAction, message: string): ActivityLog {
  const activity: ActivityLog = {
    id: createActivityId(),
    action,
    message,
    createdAt: new Date().toISOString(),
  }

  writeStoredActivities([activity, ...readStoredActivities()])

  return activity
}

export function getRecentActivities(limit = 20): ActivityLog[] {
  const normalizedLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 20
  return readStoredActivities().slice(0, normalizedLimit)
}

export function clearActivities(): void {
  const storage = getStorage()

  try {
    storage.removeItem(STORAGE_KEY)
  } catch (error) {
    throw new Error(`Activity log storage is unavailable: ${getErrorMessage(error)}`)
  }
}
