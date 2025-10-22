import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ListItem from '../ListItem.vue'

describe('ListItem.vue', () => {
  it('the component rendered correctly', () => {
    const wrapper = mount(ListItem, {
      props: {
        itemData: {
          id: 5,
          name: 'ListItem',
          subHeading: 'SubHeading of the ListItem',
          status: 'completed'
        },
        isItemActive: false
      }
    })

    // expect(wrapper.text()).toContain('Hello, Alice!')
    expect(wrapper.find(".description__title").text()).toBe("ListItem")
    expect(wrapper.find(".description__subtitle").text()).toBe("SubHeading of the ListItem")
  })

  it('is the component show up the Active behavior', () => {
    const wrapper = mount(ListItem, {
      props: {
        itemData: {
          id: 5,
          name: 'ListItem',
          subHeading: 'SubHeading of the ListItem',
          status: 'completed'
        },
        isItemActive: true
      }
    })
    
    const sectionTop = wrapper.find(`.section-top`)
    expect(sectionTop.classes()).toContain('active-item')
  })
})





