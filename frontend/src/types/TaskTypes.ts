export interface ITaskCollectionItem {
  id: number
  name: string
  subHeading: string
  status: string
}

export type UViewportSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl'
export type UResponseStatus = 'completed' | 'open'

export interface ITaskItemField {
  id: string
  type: string
  content: string
  size: Record<UViewportSize, number>
}

export interface ITaskItem {
  id: number
  name: string
  subHeading: string
  requiresSubmit: boolean
  status: UResponseStatus
  fields: ITaskItemField[]
}