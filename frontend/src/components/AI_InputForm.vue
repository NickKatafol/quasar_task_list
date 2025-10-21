<script setup lang="ts">
import { onMounted, watch } from 'vue';
import type { IFormProps } from 'src/types/InputFormTypes';
import type { ITaskItemField, UFieldType } from 'src/types/TaskTypes';
import { computed, ref, toRefs, nextTick } from 'vue';

//1. common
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
      size: { lg: 5, md: 5, sm: 5, xs: 5 },
      placeholder: '',
      icon: '',
      isDisabled: false
    })
  },
  index: {
    type: Number,
    default: 0
  }
});

const { form, index } = toRefs<IFormProps>(pr);

const emits = defineEmits<{
  'form-calling': [pl: any]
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

const htmlID = ref('');
if (form.value && form.value.id)
  htmlID.value = form.value.id + index?.value;


//2. CSS
const repaint = ref(true);
const key = ref(Date.now());

const style = ref(``)
const CSS = ref(``)

function styleGenerator(size: ITaskItemField['size']): string {
  const widthRange = {
    '1': 8.33,
    '2': 16.66,
    '3': 25,
    '4': 33.33,
    '5': 41.66,
    '6': 50,
    '7': 58.33,
    '8': 66.66,
    '9': 75,
    '10': 83.33,
    '11': 91.66,
    '12': 100
  }

  console.log('===SIZE===', size)
    
  if (size)
    return `
      <style>
      @media (width <=40rem) {
        .custom {
          width: ${widthRange[size?.xs]}% !important;
        }
      }
      @media (width >=40rem) {
        .custom {
          width: ${widthRange[size?.sm]}% !important;
        }
      }
      @media (width >=48rem) {
        .custom {
          width: ${widthRange[size?.md]}% !important;
        }
      }
      @media (width >=64rem) {
        .custom {
          width: ${widthRange[size?.lg]}% !important;
        }
      }
      .custom {
        color: red;
      }
      </style>
    `
  return ``
}

watch(() => form.value.size, newVal => {
  console.log('newVal ====', newVal)

  style.value = styleGenerator(newVal)
  CSS.value = style.value
})

// onMounted(() => {
//   console.log(`css ==${index?.value}==`, form.value.size)

// })

  // style.value = styleGenerator({
	// 				lg: 10,
	// 				md: 4,
	// 				sm: 9,
	// 				xs: 3,
	// 			})


//3. Validation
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

//4. Data output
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
    emits('form-calling', { formIndex: index?.value, val, formErrorCount: formErrorCount.value })
  }
});

function onFileHolder({ target }: any) {
  if (target?.type !== 'file')
    return

  const fileType = target.files[0].name.split('.').pop()

  if (!['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'pdf'].includes(fileType))
    warnings.value.attachmentType = `The .${fileType} document you downloaded is not permitted by its format.`
  else {
    warnings.value.attachmentType = ''
    let fd = new FormData()
    fd.append('file', target.files[0])
    formErrorCount.value = countTheErrors()
    emits('form-calling', { formIndex: index?.value, val: fd, formErrorCount: formErrorCount.value })
  }
}


</script>

<template>
  <div v-if="repaint" :key="key" class="form-wrapper custom">
    <div v-html="CSS">
    </div>

    <div v-if="form.label">
      <span class="capitalize">{{ form.label }} == {{ form.isDisabled }} </span><span v-if="form.optional"
        class="text-[0.7rem] opacity-80">
        (Optional)</span>
    </div>

    <div v-if="form.type === 'paragraph'">
      {{ form.content }}
    </div>

    <select v-else-if="form.type === 'inputSelect'" :disabled="form.isDisabled == null ? false : form.isDisabled"
      class="select-form" v-model="output">
      <option disabled :value="''">Select Country</option>
      <option v-for="(set, ind) of form.options" :key="ind + 'select'" :value="set.value"
        :disabled="form.isDisabled == null ? false : form.isDisabled">
        {{ set.label }}
      </option>
    </select>

    <div v-else-if="form.type === 'inputTextArea'" class="textarea-wrapper w-full">
      <textarea v-model="output" :disabled="form.isDisabled == null ? false : form.isDisabled" rows="10" maxlength="400"
        minlength="3" class="border border-gray-500 rounded-[6px] w-full"></textarea>
    </div>

    <div v-else class="input-container">
      <input v-model="output" :disabled="form.isDisabled == null ? false : form.isDisabled" @change="onFileHolder"
        accept="'image/*" :type="toHTMLinputType[form.type]" :id="htmlID" :placeholder="form.placeholder || ''"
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
input[type="file"]::file-selector-button {
  width: rem(50);
  height: rem(25);
  background: url(../assets/attachment.jpg) no-repeat;
  opacity: 0.6;
  background-size: contain;
  background-color: transparent;
  color: transparent;
  border: none;
  cursor: pointer;
  margin-left: rem(4);
}

input[type="file"] {
  cursor: pointer;
}

.form-wrapper {
  border: red 1px solid;

  .select-form {
    // width: 100%;
    // flex: 1;
    min-height: rem(40);
    border: $gray_medium 1px solid;
    border-radius: rem(6);
    background: transparent;
  }

  .input-container {
    display: flex;
    align-items: center;
    border: $gray_medium 1px solid;
    min-height: rem(40);
    border-radius: rem(6);

    &__input {
      // width: 100%;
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
