import { describe, it, expect } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import AI_InputForm, { type IAI_InputFormProps } from '../AI_InputForm.vue'


function mounter({ type, optional }: any) {
  return shallowMount(AI_InputForm, {
    props: {
      content: 'Paragraph mode. Lorem.',
      size: { lg: 12, md: 12, sm: 12, xs: 12 },
      formMarginX: '1rem',
      errorAndUnfieldedFormIndexes: [3],

      params: {
        index: 3,
        formId: 'input',
        itemId: 0,
        pageId: 'pageId',
        type,
        label: '',
        optional,
        validation: {
          min: 3
        },
        warnings: { min: '', max: '', acceptType: '' }
      }
    }
  })
}

describe('AI_InputForm.vue', () => {
  it('the component on the Paragraph mode is rendered correctly', () => {
    const wrapper = mounter({ type: 'paragraph', optional: false })

    expect(wrapper.text()).toContain('Paragraph mode. Lorem.')
  })
  
})


