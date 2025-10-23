//main
export interface ITaskItem extends ITaskCollectionItem {
  requiresSubmit: boolean
  fields: ITaskItemField[]
};

export interface ITaskCollectionItem {
  id: number
  name: string
  subHeading: string
  status: UResponseStatus
};

//Fields of main
export interface ITaskItemField {
  content?: string    //it will be the output of ANY the forms. Required.
  id?: string
  type?: UFieldType
  label?: string
  optional?: boolean
  options?: {value: string, label: string}[]
  validation?: {
    min?: number
    max?: number
    acceptType?: UFileAcceptedType
  }
  size?: {
    "max-sm"?: UFieldSizeRange
    xs?: UFieldSizeRange
    sm?: UFieldSizeRange
    md?: UFieldSizeRange
    lg?: UFieldSizeRange
  }
  isTitle?: boolean
  notMargin?: boolean
};

export type UViewportSize = 'max-sm' | 'xs' | 'sm' | 'md' | 'lg';
export type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type UResponseStatus = 'completed' | 'open';
export type UFieldType = 'paragraph' | 'inputText' | 'inputDocument' | 'inputSelect' | 'inputTextArea' | 'checkbox';
export type UFileAcceptedType = 'image' | 'pdf';





