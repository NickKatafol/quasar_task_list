import { ITaskItemField } from "./TaskTypes"

export interface IFormProps {
  form: IFormSet
  index?: number
}

export interface IFormSet extends ITaskItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
}

export interface IOnFormCollHolder {
  index: number
  val: any
}


