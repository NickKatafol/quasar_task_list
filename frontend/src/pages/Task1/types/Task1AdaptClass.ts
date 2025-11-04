import type { IAI_InputFormParams } from "src/components/AI_InputForm.vue";
import type { IItem, IItemField } from "./ItemTypes";

export interface ITask1AdaptClass extends Omit<IItem, 'fields'> {
  fields: (IAI_InputFormParams & IItemField)[]
};

export interface IAdaptClassParam {
  pageId: string
  formMarginX: string
}

export class Task1AdaptClass {
  item: ITask1AdaptClass
  id: number

  constructor(initItem: IItem, params: IAdaptClassParam) {
    //1. catch the initial data
    this.item = JSON.parse(JSON.stringify(initItem))
    this.id = initItem.id

    //2. Push the header as a additional field on the top of the fields.
    this.item.fields.unshift({
      formId: 'title-0',
      type: 'paragraph',
      content: this.item.name,
      size: {
        lg: 12,
        md: 12,
        sm: 12,
        xs: 12,
      },
      isTitle: true
    })

    //3. fix the fields
    let index = 0;

    for (let field of this.item.fields) {
      field.content = field.content || ''
      field.index = index
      index++

      field.formId = field.id || 'title'
      field.itemId = this.item.id
      field.pageId = params.pageId

      field.type = Task1AdaptClass.HTMLInputType[field.type]

      field.formMarginX = params.formMarginX

      let acceptTypes: string[] = []
      if (field.validation?.acceptType) {
        if ([...Task1AdaptClass.imgFormats, 'image'].includes(field.validation?.acceptType))
          acceptTypes = Task1AdaptClass.imgFormats;
        if (Task1AdaptClass.docFormats.includes(field.validation?.acceptType))
          acceptTypes = Task1AdaptClass.docFormats;
      }
      field.validator = field.validation && Task1AdaptClass.validatorGenerator(field.validation, acceptTypes)

      field.warning = ''
    }
  }

  static validatorGenerator(validation: IItemField['validation'], acceptTypes: string[]) {
    return function (val: any) {
      let warning = ``

      if (validation?.min && typeof val === 'string') {
        if (val?.length < validation?.min && val?.length > 0)
          warning += `minimum line length: ${validation?.min} characters`;
        else
          warning += '';
      }

      if (validation?.max && typeof val === 'string') {
        if (val?.length > validation?.max)
          warning += `maximum line length: ${validation?.max} characters`;
        else
          warning += '';
      }

      if (validation?.acceptType) {
        const fileName = val.name;
        const fileType = fileName.split('.').pop() || '';

        if (!acceptTypes.includes(fileType))
          warning += `Get allowed only ${acceptTypes.join(', ')}. Not the ${fileType}.`;
      }
      return warning;
    }
  }

  static HTMLInputType: Readonly<{ [k: string]: string }> = {
    'paragraph': 'paragraph',
    'inputText': 'text',
    'inputDocument': 'file',
    'inputSelect': 'select',
    'inputTextArea': 'textarea'
  };

  static imgFormats = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg']
  static docFormats = ['pdf']

}










