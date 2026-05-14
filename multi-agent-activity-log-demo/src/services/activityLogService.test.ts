import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  addActivity,
  clearActivities,
  getRecentActivities,
} from './activityLogService'

describe('activityLogService', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('adds an activity and returns it from queries', () => {
    const created = addActivity('create', 'Created a new record')
    const activities = getRecentActivities()

    expect(activities).toHaveLength(1)
    expect(activities[0]).toEqual(created)
    expect(created).toMatchObject({
      action: 'create',
      message: 'Created a new record',
    })
    expect(created.createdAt).toEqual(expect.any(String))
  })

  it('returns newest activities first', () => {
    addActivity('create', 'first')
    addActivity('update', 'second')
    addActivity('delete', 'third')

    expect(getRecentActivities().map((activity) => activity.message)).toEqual([
      'third',
      'second',
      'first',
    ])
  })

  it('limits default queries to the most recent 20 activities', () => {
    for (let index = 0; index < 25; index += 1) {
      addActivity('create', `item ${index}`)
    }

    const activities = getRecentActivities()

    expect(activities).toHaveLength(20)
    expect(activities[0].message).toBe('item 24')
    expect(activities[19].message).toBe('item 5')
  })

  it('clears all stored activities', () => {
    addActivity('create', 'Created something')

    clearActivities()

    expect(getRecentActivities()).toEqual([])
  })

  it('throws a clear error when localStorage access fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('boom')
    })

    expect(() => getRecentActivities()).toThrow(
      'Activity log storage is unavailable: boom',
    )
  })
})
