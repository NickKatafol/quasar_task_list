import type { IItem, IItemField } from "./ItemTypes"

export interface IFormProps {
  form: IFormSet
  itemId?: number
  index?: number
  disableStatuses?: Map<IItem['id'], boolean>
  errorAndUnfieldedFormIndexes?: IOnFormCallHolder['formIndex'][]
};

export interface IFormSet extends IItemField {
  placeholder?: string
  icon?: 'search' | 'attachment'
  notMargin?: boolean
};

export interface IOnFormCallHolder {
  formIndex: number
  val: unknown
  warnings: Record<string, string>
};

export interface IFormWarnings {
  min: string
  max: string
  attachmentType: string
}


