import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import AI_InputForm from '../AI_InputForm.vue'
import { createTestingPinia } from '@pinia/testing'
import { useTaskStore } from '../../stores/taskStore';
import { BaseStorePlugin } from '../../stores/baseStorePlugin.pinia';
import type { ITaskItemField } from 'src/types/TaskTypes';



describe('AI_InputForm.vue', () => {
  function mounter({ type, optional }: ITaskItemField) {
    return shallowMount(AI_InputForm, {
      props: {
        form: {
          content: 'Paragraph mode. Lorem.',
          id: '5',
          type,
          label: '',
          optional,
          validation: null,
          size: { lg: 5, md: 5, sm: 5, xs: 5 },
          placeholder: '',
          icon: '',
        },
        taskId: 15,
        index: 1,
        disableStatuses: new Map([[15, false]])
      },
    })
  }

  it('the component on the Paragraph mode rendered correctly', () => {
    const wrapper = mounter({ type: 'paragraph' })
    expect(wrapper.text()).toContain('Paragraph mode. Lorem.')
  })


})

