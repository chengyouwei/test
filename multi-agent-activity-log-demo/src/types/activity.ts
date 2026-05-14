export type ActivityAction = 'create' | 'update' | 'delete'

export interface ActivityLog {
  id: string
  action: ActivityAction
  message: string
  createdAt: string
}
