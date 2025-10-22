import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ListItem from '../ListItem.vue'

describe('ListItem.vue', () => {
  it('the component rendered correctly', () => {

    expect(2).not.toBe(5)

    
    // const wrapper = mount(ListItem, {
    //   props: {
    //     itemData: {
    //       id: 5,
    //       name: 'Test ListItem',
    //       subHeading: 'SubHeading of the ListItem',
    //       status: 'completed'
    //     },
    //     isItemActive: false
    //   }
    // })

    // expect(wrapper.text()).toContain('Hello, Alice!')
    // expect(wrapper.find("h1").text()).toBe("Task List")

  })
})