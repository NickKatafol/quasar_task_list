import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ItemCard from '../ItemCard.vue'

describe('ItemCard.vue', () => {
  it('the component rendered correctly', () => {
    const wrapper = mount(ItemCard, {
      props: {
        itemData: {
          id: 5,
          name: 'ItemCard',
          subHeading: 'SubHeading of the ItemCard',
          status: 'completed'
        },
        isItemActive: false
      }
    })

    expect(wrapper.find(".description__title").text()).toBe("ItemCard")
    expect(wrapper.find(".description__subtitle").text()).toBe("SubHeading of the ItemCard")
  })

  it('is the component show up the Active behavior', () => {
    const wrapper = mount(ItemCard, {
      props: {
        itemData: {
          id: 5,
          name: 'ItemCard',
          subHeading: 'SubHeading of the ItemCard',
          status: 'completed'
        },
        isItemActive: true
      }
    })
    
    const sectionTop = wrapper.find(`.section-top`)
    expect(sectionTop.classes()).toContain('active-item')
  })
})





