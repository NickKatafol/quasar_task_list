import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import AI_InputForm from '../AI_InputForm.vue'
import { createTestingPinia } from '@pinia/testing'
import { useTaskStore } from '../../stores/taskStore';
import { BaseStorePlugin } from '../../stores/baseStorePlugin.pinia';



describe('AI_InputForm.vue', () => {


    function mounter({
            content,
            id,
            type,
            label,
            optional,
            validation,
            size,
            placeholder,
            icon,
            disableStatuses = new Map([[15, false]])
    }) {
      return shallowMount(AI_InputForm, {
        props: {
          form: {
            content,
            id: '5',
            type,
            label,
            optional,
            validation: null,
            size: { lg: 5, md: 5, sm: 5, xs: 5 },
            placeholder: '',
            icon: '',
          },
          taskId: 15,
          index: 1,
          disableStatuses
        },
      })
    }
    


  it('the component on the Paragraph mode rendered correctly', () => {
    
    const wrapper = mounter({type: 'paragraph', content: 'Paragraph mode. Lorem.'})

    expect(wrapper.text()).toContain('Paragraph mode. Lorem.')
  })

})


    // const wrapper = shallowMount(AI_InputForm, {
    //   props: {
    //     form: {
    //       content: 'Paragraph mode. Lorem.',
    //       id: '5',
    //       type: 'paragraph',
    //       label: '',
    //       optional: false,
    //       validation: null,
    //       size: { lg: 5, md: 5, sm: 5, xs: 5 },
    //       placeholder: '',
    //       icon: '',
    //       isDisabled: false
    //     },
    //     taskId: 15,
    //     index: 1,
    //     disableStatuses: new Map([[15, false]])
    //   },
    // })






//===================

    // const mockStore = {
    //   disableStatuses: new Map([[15, false]]),
    //   // GET_DISABLE_STATUS: vi.fn(),
    //   GET_DISABLE_STATUS: () => false
    // }


// // tests/unit/Counter.spec.ts
// // Optional: this allows you to control store behavior
// const mockStore = {
//   count: 42,
//   increment: vi.fn()
// }

// describe('Counter.vue', () => {
//   it('renders stubbed count from Pinia', () => {
//     const wrapper = shallowMount(Counter, {
//       global: {
//         plugins: [
//           createTestingPinia({
//             stubActions: false, // set to true if you don’t want real actions to run
//             createSpy: vi.fn,    // use vi.fn for actions
//             initialState: {
//               counter: mockStore
//             }
//           })
//         ]
//       }
//     })

//     expect(wrapper.text()).toContain('Count: 42')
//   })
// })



//----------
// const taskStore = useTaskStore();

// expect(wrapper.find(".content").text()).toBe("Paragraph mode. Lorem.")    //pricisly



// expect(wrapper.text()).toContain('Paragraph mode. Lorem.')


// expect(wrapper.find(".description__title").text()).toBe("ListItem")
// expect(wrapper.find(".description__subtitle").text()).toBe("SubHeading of the ListItem")



//-----------

  // beforeEach(() => {

  //   const store = useTaskStore() // uses the testing pinia!
  //   store.n // 20


  //   // state can be directly manipulated
  //   store.name = 'my new name'
  //   // can also be done through patch
  //   store.$patch({ name: 'new name' })
  //   expect(store.name).toBe('new name')


  //   // actions are stubbed by default, meaning they don't execute their code by default.
  //   // See below to customize this behavior.
  //   store.someAction()

  //   expect(store.someAction).toHaveBeenCalledTimes(1)
  //   expect(store.someAction).toHaveBeenLastCalledWith()


  // })
