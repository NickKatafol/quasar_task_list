//main
export interface IItem extends ICollectionItem {
  requiresSubmit: boolean
  fields: IItemField[]
};

export interface ICollectionItem {
  id: number
  name: string
  subHeading: string
  status: UResponseStatus
};

//Fields of main
export interface IItemField {
  content?: any     //it will be the output of ANY the forms. 
  id?: string
  type?: UFieldType
  label?: string
  optional?: boolean
  options?: { value: string, label: string }[]
  validation?: {
    min?: number
    max?: number
    acceptType?: UFileAcceptedType
  }
  size?: {
    xs?: UFieldSizeRange
    sm?: UFieldSizeRange
    md?: UFieldSizeRange
    lg?: UFieldSizeRange
  }
  isTitle?: boolean
  warnings?: IFormWarnings
};

export type UViewportSize = 'max-sm' | 'xs' | 'sm' | 'md' | 'lg';
export type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type UResponseStatus = 'completed' | 'open';
export type UFieldType = 'paragraph' | 'inputText' | 'inputDocument' | 'inputSelect' | 'inputTextArea';
export type UFileAcceptedType = 'image' | 'pdf';


export type IFormWarnings = Record<keyof IValidation, string>
export interface IValidation {
  min?: number
  max?: number
  acceptType?: UFileAcceptedImageType | 'image' | 'pdf'
}
type UFileAcceptedImageType = 'jpg' | 'jpeg' | 'gif' | 'webp' | 'svg';

