import type { IItem, IItemField } from "./ItemTypes"

//a
export interface IFormProps {
  form: IFormSet
  itemId?: number
  index?: number
  disableStatuses?: Map<IItem['id'], boolean>
  errorAndUnfieldedFormIndexes?: IFormOutput['formIndex'][]
};

export interface IFormSet extends IItemField {
  placeholder?: string
  icon?: 'search' | 'attachment'
  notMargin?: boolean
};

//b
export interface IFormOutput {
  formIndex: number
  val: unknown
  warnings: Record<keyof IFormWarnings, string>
};

export interface IFormWarnings {
  min: string
  max: string
  attachmentType: string
}


