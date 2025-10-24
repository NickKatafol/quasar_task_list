//main
interface ITaskItem extends ITaskCollectionItem {
  requiresSubmit: boolean
  fields: ITaskItemField[]
};

interface ITaskCollectionItem {
  id: number
  name: string
  subHeading: string
  status: UResponseStatus
};

//Fields of main
interface ITaskItemField {
  content?: string    //it will be the output of ANY the forms. 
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

type UViewportSize = 'max-sm' | 'xs' | 'sm' | 'md' | 'lg';
type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
type UResponseStatus = 'completed' | 'open';
type UFieldType = 'paragraph' | 'inputText' | 'inputDocument' | 'inputSelect' | 'inputTextArea' | 'checkbox';
type UFileAcceptedType = 'image' | 'pdf';

export type {ITaskItem, ITaskCollectionItem, ITaskItemField, UViewportSize, UFieldSizeRange, UResponseStatus, UFieldType, UFileAcceptedType}



