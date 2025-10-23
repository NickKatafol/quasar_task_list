<script setup lang="ts">
import type { IFormProps, IOnFormCallHolder } from 'src/types/InputFormTypes';
import type { ITaskItem, ITaskItemField, UFieldType } from 'src/types/TaskTypes';
import { computed, ref, toRefs, watch } from 'vue';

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
    })
  },
  taskId: {
    type: Number,
    default: 0
  },
  index: {
    type: Number,
    default: 0
  },
  disableStatuses: {
    type: Map<ITaskItem['id'], boolean>,
    default: () => { return new Map() }
  },
  unionOfErrorAndUnfieldedFormIndexes: {
    type: Array,
    default: () => ([])
  },
});

const { form, taskId, index, disableStatuses, unionOfErrorAndUnfieldedFormIndexes } = toRefs<IFormProps>(pr);

const emits = defineEmits<{
  'form-calling': [pl: IOnFormCallHolder]
}>();

type UInputTypes = 'text' | 'textarea' | 'checkbox' | 'radio' | 'file' | 'dataset' | 'select' | 'paragraph';
const HTMLinputTypeMatch: Record<UFieldType, UInputTypes> = {
  'paragraph': 'paragraph',
  'inputText': 'text',
  'inputDocument': 'file',
  'inputSelect': 'select',
  'inputTextArea': 'textarea',
  'checkbox': 'checkbox'
};

const htmlID = ref('');
if (form?.value?.id)
  htmlID.value = form.value.id + index?.value;


//2. CSS
const style = ref(``)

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

  if (size && taskId?.value)
    return `
      @media (width <=40rem) {
        .custom-${taskId.value}-${form.value.id} {
          width: ${widthRange[size?.xs]}%;
        }
      }
      @media (width >=40rem) {
        .custom-${taskId.value}-${form.value.id} {
          width: ${widthRange[size?.sm]}%;
        }
      }
      @media (width >=48rem) {
        .custom-${taskId.value}-${form.value.id} {
          width: ${widthRange[size?.md]}%;
        }
      }
      @media (width >=64rem) {
        .custom-${taskId.value}-${form.value.id} {
          width: ${widthRange[size?.lg]}%;
        }
      }
    `
  return ``
}

watch(() => form.value.size, newVal => {
  style.value = styleGenerator(newVal)
  const styleEl = document.createElement('style')
  styleEl.innerText = style.value
  document.head.append((styleEl))
}, { immediate: true, deep: true })



//3. Validation
const warnings = ref({ min: '', max: '', attachmentType: '' });
const formErrorCount = ref(0);

/**
 * count the form errors
 */
function countTheErrors() {
  formErrorCount.value = 0
  for (const [key, val] of Object.entries(warnings.value)) {
    if (val)
      formErrorCount.value += 1
  }
}


//4. Settings

/**
 * make the forms desabled
 */
// @ts-expect-error: Temporary workaround
const isDisable = computed<boolean>(() => {
  if (taskId?.value && disableStatuses?.value)
    return disableStatuses.value.get(taskId.value)
  return false
})


//5. Data output
const buffer = ref('');
if (form?.value?.content)
  buffer.value = form.value.content

const output = computed({
  get() {
    return buffer.value
  },
  set(val) {
    if (form.value.type !== 'inputDocument') {

      if (form.value?.validation?.min) {
        if (val?.length < form.value?.validation?.min && val?.length > 0)
          warnings.value.min = `minimum line length: ${form.value.validation?.min} characters`
        else
          warnings.value.min = ''
      }

      if (form.value?.validation?.max) {
        if (val?.length > form.value.validation?.max)
          warnings.value.max = `maximum line length: ${form.value.validation?.max} characters`
        else
          warnings.value.max = '';
      }

      buffer.value = val
      countTheErrors()

      if (index?.value != null)
        emits('form-calling', { formIndex: index?.value, val, formErrorCount: formErrorCount.value, isOptional: form.value.optional })
    }
  }
});

/**
 * processing the captured file
 */
const isFileCaptured = ref(false)
function onFileHolder({ target }: Event) {
  if (target?.type !== 'file')
    return;

  let fd = null;

  const fileType = target.files[0].name.split('.').pop();
  let allowedFileTypes: string[] = [];
  if (form.value.validation?.acceptType === 'image') allowedFileTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
  if (form.value.validation?.acceptType === 'pdf') allowedFileTypes = ['pdf'];

  if (!allowedFileTypes.includes(fileType))
    warnings.value.attachmentType = `Get allowed only ${allowedFileTypes.join(', ')}. Not the ${fileType}.`;
  else {
    warnings.value.attachmentType = '';
    fd = new FormData()
    fd.append('file', target.files[0])
  }

  countTheErrors()

  if (index?.value != null)
    emits('form-calling', { formIndex: index?.value, val: fd, formErrorCount: formErrorCount.value, isOptional: form.value.optional })

  isFileCaptured.value = true
}

const isUnvalid = computed(() => {
  console.log('index?.value ======', index?.value)
  console.log("unionOfErrorAndUnfieldedFormIndexes?.value?.includes(index?.value) ====", unionOfErrorAndUnfieldedFormIndexes?.value?.includes(index?.value))
  console.log(' output.value======', output.value)
  console.log(' isFileCaptured.value======', isFileCaptured.value)
  console.log(' (output.value || isFileCaptured.value)======', (output.value || isFileCaptured.value))

  console.log('')


  // if (index?.value)
  //   return unionOfErrorAndUnfieldedFormIndexes?.value?.includes(index?.value) && 
  // !((output.value && !warnings.value) || (isFileCaptured.value&& !warnings.value));
  // return false;

  if (index?.value)
    return unionOfErrorAndUnfieldedFormIndexes?.value?.includes(index?.value)
  return false;
})

// const isFocusIn = computed(() => {
//   console.log('focus ====', document.getElementById(htmlID.value) === document.activeElement)
//   return document.getElementById(htmlID.value) === document.activeElement;
// })

const isFocusIn = ref(false);
console.log('isFocusIn ###############', isFocusIn.value)

function onUpOfTheTarget() {
  isFocusIn.value = true;
  console.log('isFocusIn ###############', isFocusIn.value)
}

watch(() => [...unionOfErrorAndUnfieldedFormIndexes?.value], newVal => {
  if (newVal.length)
    isFocusIn.value = false
}, { immediate: true, deep: true })



</script>

<template>
  <div class="superwrapper" :class="[`custom-${taskId}-${form.id}`]">
    <div @mouseenter="onUpOfTheTarget" class="form-wrapper" :class="{ 'mx-[1rem]': !form.notMargin }">
      <div v-if="form.label">
        <span class="capitalize">{{ form.label }} = {{ unionOfErrorAndUnfieldedFormIndexes }}</span>
        <span v-if="form.optional" class="text-[0.7rem] opacity-80"> (Optional)</span>
      </div>

      <div v-if="form.type === 'paragraph'" :class="{ title: form.isTitle }" class="content">
        {{ form.content }}
      </div>

      <select :id="htmlID" v-else-if="form.type === 'inputSelect'" v-model="output" :disabled="isDisable"
        class="select-form" :class="{ 'unvalid': isUnvalid && !isFocusIn }">
        <option disabled value="">Select Country</option>
        <option v-for="(set, ind) of form.options" :key="ind + 'select'" :value="set.value" :disabled="isDisable">
          {{ set.label }}
        </option>
      </select>

      <div v-else-if="form.type === 'inputTextArea'" class="textarea-wrapper w-full"
        :class="{ 'unvalid': isUnvalid && !isFocusIn }">
        <textarea :id="htmlID" v-model="output" :disabled="isDisable" rows="6" maxlength="400" minlength="3"
          class="border border-gray-500 rounded-[6px] w-full"></textarea>
      </div>

      <div v-else>
        <div v-if="form.type" class="input-container">
          <input v-model="output" :disabled="isDisable" @change="onFileHolder" accept="'image/*"
            :type="HTMLinputTypeMatch[form.type]" :id="htmlID" :placeholder="form.placeholder || ''"
            class="input-container__input" :class="{ 'unvalid': isUnvalid && !isFocusIn }" />
          <div :class="{
            'input-container__search-icon': form.icon === 'search',
            'input-container__attachment-icon': form.icon === 'attachment',
          }"></div>
        </div>
      </div>

      <div class="warning min-h-7 pt-1 text-red-600 w-full">
        <div v-for="(warning, key, ind) of warnings" :key="ind + 'warning'">
          {{ warning }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.title {
  font-weight: 700;
  font-size: 1.5rem;
  line-height: 2rem;
  margin-bottom: 0.5rem;
}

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

.superwrapper {
  height: fit-content;
  display: flex;

  .form-wrapper {
    width: 100%;

    .select-form {
      width: 100%;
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
        width: 100%;
        margin: 0 rem(8);
        order: 2;
      }

      &__search-icon {
        width: rem(16);
        height: rem(16);
        background: url(../assets/search.jpeg) no-repeat;
        background-size: contain;
        margin-right: rem(8);
        order: 3;
        margin-top: rem(4);
      }

      &__attachment-icon {
        width: rem(30);
        height: rem(30);
        background: url(../assets/att.jpg) no-repeat;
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
}

.unvalid {
  border-bottom: $red_faded 1px solid;
}
</style>
