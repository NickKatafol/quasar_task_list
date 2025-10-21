import { ITaskItemField } from "./TaskTypes"

export interface IFormProps {
  form: IFormSet
  taskId?: number
  index?: number
}

export interface IFormSet extends ITaskItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
}

export interface IOnFormCallHolder {
  formIndex: number
  val: any
  formErrorCount: number
}


