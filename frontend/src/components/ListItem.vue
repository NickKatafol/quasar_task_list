<script setup lang="ts">
import type { ITaskCollectionItem } from "../types/TaskTypes";

const { itemData, isItemActive } = defineProps<{
  itemData: ITaskCollectionItem
  isItemActive: boolean
}>()



</script>

<template>
  <div class="list-wrapper">
    <div :data-id="itemData.id" :class="{'active-item': isItemActive}" class="section-top">
      <div class="description">
        <div :class="{'active-title': isItemActive}" class="description__title" :data-id="itemData.id">{{ itemData.name }}</div>
        <div class="description__subtitle">{{ itemData.subHeading }}</div>
      </div>
      <div class="arrow">
        <div class="arrow__right"></div>
      </div>
    </div>

    <div class="section-battom">
    </div>
  </div>
</template>

<style scoped lang="scss">
/**
 * SCSS & BEM implementation
 * as the skills demonstration along with the implementating tailwind css as well.
 */
.list-wrapper {
  .section-top {
    display: flex;
    align-items: center;
    padding: rem(8) rem(16);
    transition: all ease 0.5s;

    .description {
      flex: 1;
      margin-right: rem(20);
      pointer-events: none;

      &__title {
        font-weight: 700;
        pointer-events: none;
      }

      &__subtitle {
        font-size: 0.7rem;
        opacity: 0.8;
        pointer-events: none;
      }
    }

    .arrow {
      max-width: rem(14);
      height: rem(14);
      margin-right: rem(20);
      pointer-events: none;

      &__right {
        width: rem(14);
        height: rem(14);
        border-left: $gray_medium rem(3) solid;
        border-bottom: $gray_medium rem(3) solid;
        transform: rotate(-135deg);
        pointer-events: none;
      }
    }

    &:hover {
      cursor: pointer;
      background: $gray_extralight;
    }
  }

  .section-battom {
    width: calc(100% - 2rem);
    height: rem(8);
    border-bottom: $gray_light 1px solid;
    margin: 0 auto;    
  }
}

.active-item {
  background: #daf5ff;
}

.active-title {
  color: $blue_dark;
}
</style>
