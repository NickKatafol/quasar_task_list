import type { IAI_InputFormParams } from "src/components/AI_InputForm.vue";
import type { IItem, IItemField, UFieldSizeRange, UViewportSize } from "./ItemTypes";
import type { IFormOutput_Task1Store } from "../stores/Task1Store";

export interface ITask1AdaptClass extends Omit<IItem, 'fields'> {
  fields: Task1Field[]
};

export interface IAdaptClassParam {
  pageId: string
  formMarginX: string
  validatorSetPath: string
}

export class Task1Field implements IAI_InputFormParams {
  content: any
  index: number | undefined
  formId: string | undefined
  id: string | undefined
  itemId: number | undefined
  pageId: string | undefined
  type: 'paragraph' | "text" | "file" | "select" | "textarea"
  size: Record<UViewportSize, UFieldSizeRange> | any
  formMarginX: string
  label: string | undefined
  optional: boolean | undefined
  options: { value: string, label: string }[] | undefined
  validation: any
  validator: ((val: any) => string) | undefined
  placeholder: string | undefined
  icon: 'search' | 'attachment' | undefined
  isTitle: boolean | undefined
  warning = ''

  constructor(field: IItemField, index: number, itemId: number, params: IAdaptClassParam) {
    for (const [key, val] of Object.entries(field)) {
      // @ts-expect-error: ts
      this[key] = val
    }

    this.content = field.content || ''
    this.index = index
    this.formId = field.id || 'title'
    this.itemId = itemId
    this.pageId = params.pageId
    this.type = Task1Field.HTMLInputType[field.type] as 'paragraph' | "text" | "file" | "select" | "textarea"
    this.formMarginX = params.formMarginX

    if (field.validation) {
      if (field.validation?.acceptType) {
        if (field.validation?.acceptType === 'image')
          this.validation.acceptableFileTypes = Task1Field.imgFormats;
        if (field.validation?.acceptType === 'pdf')
          this.validation.acceptableFileTypes = ['pdf'];
      }

      Task1Field.pipeValidatorGenerator(field.validation, params.validatorSetPath)
        .then((pipeFunction: (v: any) => string) => this.validator = pipeFunction)
    }
  }

  UPGRADE_ITEM(formOutput : IFormOutput_Task1Store ) {
      this.content = formOutput.val;
      this.warning = formOutput.warning;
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


export class Task1AdaptClass {
  item: ITask1AdaptClass
  id: number

  constructor(initItem: IItem, params: IAdaptClassParam) {

    //1. catch the initial data
    this.id = initItem.id
    const { fields: initFields, ...rest } = JSON.parse(JSON.stringify(initItem))
    this.item = { ...rest, fields: [] }

    //2. Push the header as a additional field on the top of the fields.
    const titleField: IItemField = {
      id: 'title-0',
      type: 'paragraph',
      content: rest.name,
      size: {
        lg: 12,
        md: 12,
        sm: 12,
        xs: 12,
      },
      isTitle: true
    }
    initFields.unshift(titleField)

    //3. fix the fields
    let index = 0;
    for (const initField of initFields) {
      this.item.fields.push(new Task1Field(initField, index, this.id, params))
      index++
    }
  }
}










