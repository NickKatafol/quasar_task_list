<script setup lang="ts">
import type { IFormProps } from 'src/types/InputFormTypes';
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
});

const { form, index } = toRefs<IFormProps>(pr);

const emits = defineEmits<{
  formCalling: [pl: any]
}>();

type U_html_inputTypes = 'text' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'dataset' | 'select' | 'paragraph';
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
 * set the CSS
 */
const CSS = computed<string>(() => {
  let style = ''
  if (form.value && form.value.size)
    for (let [key, val] of Object.entries(form.value.size)) {
      if (key === 'xs')
        style += ` max-sm:w-[calc(100%/12*${val})] `       //'xs' do NOT work with tailwind
      else
        style += ` ${key}:w-[calc(100%/12*${val})] `
    }
  return style;
});

const warnings = ref({ min: '', max: '', attachmentType: '' });
const formErrorCount = ref(0);
/**
 * count the form errors 
 */
function countTheErrors(): number {
  let errorCount = 0
  for (let [key, val] of Object.entries(warnings.value)) {
    if (val)
      errorCount++
  }
  return errorCount
}

const buffer = ref('');
if (form.value && form.value.content)
  buffer.value = form.value.content

const output = computed({
  get() {
    return buffer.value
  },
  set(val) {
    if (form.value && form.value.validation?.min) {
      if (val && val.length < form.value.validation?.min && val?.length > 0)
        warnings.value.min = `minimum line length: ${form.value.validation?.min} characters`
      else
        warnings.value.min = ''
    }

    if (form.value && form.value.validation?.max) {
      if (val && val.length > form.value.validation?.max)
        warnings.value.max = `maximum line length: ${form.value.validation?.max} characters`
      else
        warnings.value.max = '';
    }

    buffer.value = val
    formErrorCount.value = countTheErrors()

    console.log('emit from the form ==', { index: index?.value, val, formErrorCount: formErrorCount.value })
    emits('formCalling', { index: index?.value, val, formErrorCount: formErrorCount.value })
  }
});


const htmlID = ref('');
if (form.value && form.value.id)
  htmlID.value = form.value.id + index?.value;
</script>

<template>
  <div class="form-wrapper" :class="[CSS]">
    <div v-if="form.label" style="width: 100%;">
      <span class="capitalize">{{ form.label }} </span><span v-if="form.optional" class="text-[0.7rem] opacity-80">
        (Optional)</span>
      <span>buffer === {{ buffer }}</span>
    </div>

    <div v-if="form.type === 'paragraph'">
      {{ form.content }}
    </div>

    <div v-else-if="form.type === 'inputSelect'">
      <select>
        <option disabled :value="''">Select Country</option>
        <option v-for="(set, ind) of form.options" :key="ind + 'select'" :value="set.value">
          {{ set.label }}
        </option>
      </select>
    </div>

    <div v-else-if="form.type === 'inputTextArea'" class="textarea-wrapper" style="width: 100%;">
      <textarea v-model="output" rows="10" maxlength="400" minlength="3"
        class="border border-gray-500 rounded-[6px] w-full" style="width: 100%;"></textarea>
    </div>

    <div v-else class="input-container">
      <input v-model="output" :type="toHTMLinputType[form.type]" :id="htmlID" :placeholder="form.placeholder || ''"
        class="input-container__input" />
      <div :class="{
        'input-container__search-icon': form.icon === 'search',
        'input-container__attachment-icon': form.icon === 'attachment',
      }"></div>
    </div>

    <div class="warning min-h-7 pt-1 text-red-600 w-full">
      <div v-for="(warning, key, ind) of warnings" :key="ind + 'warning'">
        {{ warning }}
      </div>
    </div>
  </div>
</template>



<style scoped lang="scss">
.form-wrapper.textarea-wrapper {
  border: red 1px solid;
  width: 1000px;
  flex: 1;
}







.form-wrapper {

  .input-container {
    display: flex;
    align-items: center;
    border: $gray_medium 1px solid;
    min-height: rem(40);
    border-radius: rem(6);

    &__input {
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
