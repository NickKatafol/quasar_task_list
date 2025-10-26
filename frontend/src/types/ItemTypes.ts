//main
export interface IItem extends ICollectionItem {
  requiresSubmit: boolean
  fields: IItemField[]
};


// export class Item implements ICollectionItem {

//   constructor(
//     public id: number,
//     public name: string,
//     public subHeading: string,
//     public status: UResponseStatus,
//     public requiresSubmit: boolean,
//     public fields: IItemField[],
//   ) { }

//   setFieldValue(formIndex: number, val: any) {
//     if (this.fields[formIndex])
//       this.fields[formIndex].content = val
//   }
// }



export interface ICollectionItem {
  id: number
  name: string
  subHeading: string
  status: UResponseStatus
};

//Fields of main
export interface IItemField {
  content?: string    //it will be the output of ANY the forms. 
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





