import { ITaskItemField } from "./TaskTypes"

export interface IFormProps {
  index?: number
  form: IFormSet
}

export interface IFormSet extends ITaskItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
}

export interface IOnFormCollHolder {
  index: number
  val: any
}


