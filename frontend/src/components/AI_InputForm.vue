<script setup lang="ts">
import type { IInputFormProps, IInputFormInject } from 'src/types/InputFormTypes';
import { UFieldType } from 'src/types/TaskTypes';
import { computed, inject, type Ref, ref } from 'vue';

const { index, injectionKeyName } = withDefaults(defineProps<IInputFormProps>(), {
  index: 0,
  injectionKeyName: 'key'
})

const INJ = inject(injectionKeyName, () => ({
  content: '',
  id: 'input',
  type: 'inputText',
  label: '',
  optional: false,
  validation: null,
  size: { lg: 12, md: 12, sm: 12, xs: 12 },
  placeholder: ''
}), true);

const html_ID = computed(() => { if (INJ.value.id) return INJ.value.id + index; return 'input'; });

type U_html_inputTypes = 'text' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'dataset' | 'select' | 'paragraph'

const toHTMLinputType: Record<UFieldType, U_html_inputTypes> = {
  'paragraph': 'paragraph',
  'inputText': 'text',
  'inputDocument': 'file',
  'inputSelect': 'select',
  'inputTextArea': 'textarea'
};

const toHTMLwidth = {

}

const warning = ref('')


const www = 'md:w-[calc(100%/12*4)]'
// <div class="bg-red-300" :class="[www]">kola</div>



</script>


<template>
  <div class="form-wrapper">

    <div v-if="INJ.label" class="label">
      <span>{{ INJ.label }} </span><span v-if="INJ.optional"> (Optional)</span>
    </div>

<div>html_ID = {{ html_ID }}</div>
    <pre>INJ = {{ INJ }}</pre>

    <div class="input-container">
      <input 
      v-model="INJ.content"
      :type="toHTMLinputType[INJ.type || 'inputText']" 
      :placeholder="INJ.placeholder || ''" :id="html_ID"
      class="input-container__input w-1/2"
      >
      <div class="input-container__icon"></div>
    </div>

    <div class="warning">{{ warning }}</div>
  </div>
</template>


<style scoped lang="scss">
.form-wrapper {
  width: 100%;
  min-height: rem(50);

  .input-container {
    display: flex;
    align-items: center;
    border: $gray_medium 1px solid;
    height: rem(40);
    border-radius: rem(6);

    &__input {
      padding: rem(4) rem(35) rem(4) 0;
      // width: 100%;
      height: 100%;
      flex: 1;
      margin: 0 rem(8) 0 rem(16);
    }

    &__icon {
      width: rem(16);
      height: rem(16);
      background: url(../assets/search.jpeg);
      background-size: contain;
      margin-right: rem(8);

      &:hover {
        opacity: 0.7;
      }
    }
  }

}
</style>
