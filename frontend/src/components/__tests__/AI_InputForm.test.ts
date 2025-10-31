import { describe, it, expect } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import AI_InputForm from '../AI_InputForm.vue'
import type { IItemField } from '../types/ItemTypes';

describe('AI_InputForm.vue', () => {
  function mounter({ type, optional }: IItemField)  {
    return shallowMount(AI_InputForm, {
      props: {
        form: {
          content: 'Paragraph mode. Lorem.',
          id: 'input',
          type,
          label: '',
          optional,
          size: { lg: 5, md: 5, sm: 5, xs: 5 },
          placeholder: '',
        },
        taskId: 15,
        index: 1,
        disableStatuses: new Map([[15, false]])
      },

    })
  }

  it('the component on the Paragraph mode rendered correctly', () => {
    const wrapper = mounter({ type: 'paragraph', optional: true })
    
    expect(wrapper.text()).toContain('Paragraph mode. Lorem.')
  })


})


