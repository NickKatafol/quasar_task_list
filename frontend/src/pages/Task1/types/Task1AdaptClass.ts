import type { IAI_InputFormParams } from "src/components/AI_InputForm.vue";
import type { IItem, IItemField } from "./ItemTypes";

export interface ITask1AdaptClass extends Omit<IItem, 'fields'> {
  fields: (IAI_InputFormParams & IItemField)[]
};

export interface IAdaptClassParam {
  pageId: string
  formMarginX: string
  validatorSetPath: string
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

      if (field.validation) {
        if (field.validation?.acceptType) {
          if (field.validation?.acceptType === 'image')
            field.validation.acceptableFileTypes = Task1AdaptClass.imgFormats;
          if (field.validation?.acceptType === 'pdf')
            field.validation.acceptableFileTypes = ['pdf'];
        }

        Task1AdaptClass.pipeValidatorGenerator(field.validation, params.validatorSetPath)
          .then((pipeFunction: (v: any) => string) => field.validator = pipeFunction)
      }

      field.warning = ''
    }
  }


  static async pipeValidatorGenerator(validationLimits: IItemField['validation'], validatorSetPath: IAdaptClassParam['validatorSetPath']) {
    const pipePool: ((v: any) => string)[] = []

    let validatorSet: any = null
    await import(`${validatorSetPath}`)
      .then(v => validatorSet = v)

    if (validationLimits)
      for (const [key, limit] of Object.entries(validationLimits)) {
        if (key !== 'acceptType')
          pipePool.push(validatorSet[key](limit))
      }

    return function (val: any): string {
      return pipePool.reduce((lastResponce, ff) => {
        return `${lastResponce}${lastResponce ? ', ' : ''}${ff(val)}`
      }, '')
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

}










