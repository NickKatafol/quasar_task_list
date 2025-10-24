import type { IItem, IItemField } from "./TaskTypes"

export interface IFormProps {
  form: IFormSet
  taskId?: number
  index?: number
  disableStatuses?: Map<IItem['id'], boolean>
  unionOfErrorAndUnfieldedFormIndexes?: IOnFormCallHolder['formIndex'][]
};

export interface IFormSet extends IItemField  {
  placeholder?: string
  icon?: 'search' | 'attachment'
};

export interface IOnFormCallHolder {
  formIndex: number
  val: unknown
  formErrorCount: number
  isOptional: boolean | undefined
};


