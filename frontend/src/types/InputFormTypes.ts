import { ITaskItemField } from "./TaskTypes"

export interface IInputFormProps {
  index?: number
  injectionKeyName?: string
}

export interface IInputFormInject extends ITaskItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
}




