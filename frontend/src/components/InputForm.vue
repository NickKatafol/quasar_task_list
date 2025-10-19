<script setup lang="ts">
import type { IInputFormProps, IInputFormInject } from 'src/types/InputFormTypes';
import { inject } from 'vue';

const {id, index, injectionKeyName} = withDefaults(defineProps<IInputFormProps>(), {
  id: 'input',
  index: 0,
  injectionKeyName: 'key'
})

const inj = inject<IInputFormInject>(injectionKeyName)




</script>


<template>
  <div class="form-wrapper">

    <div class="input-container">
      <input type="text" placeholder="" :id class="container__input">
      <div class="container__icon"></div>
    </div>

  </div>
</template>


<style scoped lang="scss">
.form-wrapper {
  width: 100%;
  min-height: rem(50);


}
.input-container {
  display: flex;
  align-items: center;
  border: $gray_medium 1px solid;
  height: rem(40);
  border-radius: rem(6);
}

.container__input {
  padding: rem(4) rem(35) rem(4) 0;
  width: 100%;
  height: 100%;
  flex: 1;
  margin: 0 rem(8) 0 rem(16);
}

.container__icon {
  width: rem(16);
  height: rem(16);
  background: url(../assets/search.jpeg);
  background-size: contain;
  margin-right: rem(8);

  &:hover {
    opacity: 0.7;
  }
}
</style>
