<script setup lang="ts">
import type { IInputFormProps, IInputFormInject } from 'src/types/InputFormTypes';
import { UFieldType } from 'src/types/TaskTypes';
import { computed, inject, type Ref, ref, toRefs } from 'vue';

const pr = defineProps({
  form: {
    type: Object,
    default: () => ({
      content: '',
      id: 'input',
      type: 'inputText',
      label: '',
      optional: false,
      validation: null,
      size: { lg: 12, md: 12, sm: 12, xs: 12, 'max-sm': 12 },
      placeholder: '',
      icon: ''
    })
  },
  index: {
    type: Number,
    default: 0
  }

})

const { form, index } = toRefs(pr)

const emits = defineEmits<{
  formColling: [pl: any]
}>()

// // @ts-expect-error: a TS bug for a provide/inject
// const INJ = inject<Ref<IInputFormInject[]>>(injectionKeyName, () => ([{
//   content: '',
//   id: 'input',
//   type: 'inputText',
//   label: '',
//   optional: false,
//   validation: null,
//   size: { lg: 12, md: 12, sm: 12, xs: 12, 'max-sm': 12 },
//   placeholder: '',
//   icon: ''
// }]), true);


type U_html_inputTypes = 'text' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'dataset' | 'select' | 'paragraph'

const toHTMLinputType: Record<UFieldType, U_html_inputTypes> = {
  'paragraph': 'paragraph',
  'inputText': 'text',
  'inputDocument': 'file',
  'inputSelect': 'select',
  'inputTextArea': 'textarea',
  'checkbox': 'checkbox'
};


//CSS
/**
 * set the width css
 */
const CSS = computed(() => {
  let style = ''
  // // @ts-expect-error: a TS bug for a provide/inject
  // for (let [key, val] of Object.entries(INJ.value[index].size)) { 
  //   if (key === 'xs')
  //     style += ` max-sm:w-[calc(100%/12*${val})] `       //'xs' do NOT work with tailwind
  //   else
  //     style += ` ${key}:w-[calc(100%/12*${val})] `
  // }
  return style
})


//Validation
const warnings = ref({ min: '', max: '', attachmentType: '' })

const buffer = ref('')

const output = computed({
  get() {
    return buffer.value
  },
  set(val) {

    buffer.value = val
    console.log('val =====', val)

    emits('formColling', { index, val })




    // if (INJ.value && INJ.value[index] && INJ.value[index].validation?.min) {
    //   if (val && val.length < INJ.value[index].validation?.min && val?.length > 0)
    //     warnings.value.min = `minimum line length: ${INJ.value[index].validation?.min} characters`
    //   else
    //     warnings.value.min = ''
    // }

    // if (INJ.value && INJ.value[index] && INJ.value[index].validation?.max) {
    //   if (val && val.length > INJ.value[index].validation?.max)
    //     warnings.value.max = `maximum line length: ${INJ.value[index].validation?.max} characters`
    //   else
    //     warnings.value.max = ''
    // }

    // INJ.value[index].content = val
  }
})



</script>

<template>
  <div class="form-wrapper" :class="[CSS]">
    <div v-if="form.label" class="">
      <span class="capitalize">{{ form.label }} </span><span v-if="form.optional" class="text-[0.7rem] opacity-80">
        (Optional)</span>
      <span>buffer === {{ buffer }}</span>
    </div>

    <div v-if="form.type === 'paragraph'">
      {{ form.content }}
    </div>

    <div v-else-if="form.type === 'inputSelect'">
      <select>
        <option value="">OPTION-1</option>
      </select>
    </div>


    <div v-else class="input-container">
      <input v-model="output" :type="toHTMLinputType[form.type]" :id="form.id + index"
        :placeholder="form.placeholder || ''" class="input-container__input">
      <div
        :class="{ 'input-container__search-icon': form.icon === 'search', 'input-container__attachment-icon': form.icon === 'attachment' }">
      </div>
    </div>

    <div class="warning min-h-7 pt-1 text-red-600 w-full">
      <div v-for="(warning, key, ind) of warnings" :key="ind + 'warning'">
        {{ warning }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.form-wrapper {
  .input-container {
    display: flex;
    align-items: center;
    border: $gray_medium 1px solid;
    min-height: rem(40);
    border-radius: rem(6);

    &__input {
      padding: rem(4) rem(35) rem(4) 0;
      width: 100%;
      flex: 1;
      margin: 0 rem(8);
      order: 2;
    }

    &__search-icon {
      width: rem(16);
      height: rem(16);
      background: url(../assets/search.jpeg);
      background-size: contain;
      margin-right: rem(8);
      order: 3;
    }

    &__attachment-icon {
      width: rem(30);
      height: rem(30);
      background: url(../assets/att.jpg);
      background-size: contain;
      margin-left: rem(8);
      order: 1;
      opacity: 0.7;

      &:hover {
        opacity: 0.7;
      }
    }
  }
}
</style>
