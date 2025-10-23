import type { ITaskItem, ITaskItemField } from "./TaskTypes"

export interface IFormProps {
  form: IFormSet
  taskId?: number
  index?: number
  disableStatuses?: Map<ITaskItem['id'], boolean>
  unionOfErrorAndUnfieldedFormIndexes?: IOnFormCallHolder['formIndex'][]
};

export interface IFormSet extends ITaskItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
};

export interface IOnFormCallHolder {
  formIndex: number
  val: unknown
  formErrorCount: number
  isOptional: boolean | undefined
};


