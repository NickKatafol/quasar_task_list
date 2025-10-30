<script setup lang="ts">
import type { IFormProps, IFormSet, IFormOutput } from 'src/types/InputFormTypes';
import type { IItem, IItemField, UFieldType } from 'src/types/ItemTypes';
import { computed, onUnmounted, type PropType, ref, toRefs, watch } from 'vue';

//1. common
const pr = defineProps({
  form: {
    type: Object as PropType<IFormSet>,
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
  itemId: {
    type: Number,
    default: 0
  },
  index: {
    type: Number,
    default: 0
  },
  disableStatuses: {
    type: Map<IItem['id'], boolean>,
    default: () => { return new Map() }
  },
  errorAndUnfieldedFormIndexes: {
    type: Array<number>,
    default: () => ([])
  },
});

const { form, itemId, index, disableStatuses, errorAndUnfieldedFormIndexes } = toRefs<IFormProps>(pr);

const emits = defineEmits<{
  'form-calling': [pl: IFormOutput]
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
const style = ref(``);

function styleGenerator(size: IItemField['size']): string {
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
  };

  if (size && itemId?.value !== undefined)
    return `
      @media (width <=40rem) {
        .custom-${itemId.value}-${form.value.id} {
          width: ${widthRange[size?.xs]}%;
        }
      }
      @media (width >=40rem) {
        .custom-${itemId.value}-${form.value.id} {
          width: ${widthRange[size?.sm]}%;
        }
      }
      @media (width >=48rem) {
        .custom-${itemId.value}-${form.value.id} {
          width: ${widthRange[size?.md]}%;
        }
      }
      @media (width >=64rem) {
        .custom-${itemId.value}-${form.value.id} {
          width: ${widthRange[size?.lg]}%;
        }
      }
    `
  return ``
}

let styleEl: HTMLStyleElement | null = null;

watch(() => form.value, newVal => {
  style.value = styleGenerator(newVal.size)
  styleEl = document.createElement('style')
  styleEl.innerText = style.value
  document.head.append((styleEl))
}, { immediate: true, deep: true });

onUnmounted(() => {
  if (styleEl) {
    styleEl.remove();
    styleEl = null;
  }
})


//3. Validation
const warnings = ref<IFormOutput['warnings']>({ min: '', max: '', attachmentType: '' });


//4. Settings

/**
 * make the forms desabled
 */
// @ts-expect-error: Temporary workaround
const isDisable = computed<boolean>(() => {
  if (itemId?.value && disableStatuses?.value)
    return disableStatuses.value.get(itemId.value);
  return false;
});


//5. Data output
const output = computed({
  get() {
    if (form.value.warnings) {
      warnings.value = form.value.warnings
    }

    if (form.value.type !== 'inputDocument')
      return form.value.content;
    else {
      if (form.value.content) {
        isFileCaptured.value = true;
        fileName.value = form.value.content.get('file').name;
      } else {
        isFileCaptured.value = false;
        fileName.value = '';
      }
      return '';
    }
  },
  set(val) {
    if (form.value.type !== 'inputDocument') {
      if (form.value?.validation?.min) {
        if (val?.length < form.value?.validation?.min && val?.length > 0)
          warnings.value.min = `minimum line length: ${form.value.validation?.min} characters`;
        else
          warnings.value.min = '';
      }

      if (form.value?.validation?.max) {
        if (val?.length > form.value.validation?.max)
          warnings.value.max = `maximum line length: ${form.value.validation?.max} characters`;
        else
          warnings.value.max = '';
      }

      if (index?.value != null)
        emits('form-calling', { formIndex: index?.value, val, warnings: warnings.value });
    }
  }
});

/**
 * processing the captured file
 */
const isFileCaptured = ref(false)
const fileName = ref('')
let fd: any = null;

function onFileHolder({ target }: Event) {
  if (target?.type !== 'file')
    return;

  fileName.value = target.files[0].name;
  const fileType = fileName.value.split('.').pop() || '';
  let allowedFileTypes: string[] = [];
  if (form.value.validation?.acceptType === 'image') allowedFileTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
  if (form.value.validation?.acceptType === 'pdf') allowedFileTypes = ['pdf'];

  if (!allowedFileTypes.includes(fileType))
    warnings.value.attachmentType = `Get allowed only ${allowedFileTypes.join(', ')}. Not the ${fileType}.`;
  else {
    warnings.value.attachmentType = '';
    fd = new FormData();
    fd.append('file', target.files[0]);
  }

  if (index?.value != null)
    emits('form-calling', { formIndex: index?.value, val: warnings.value.attachmentType ? null : fd, warnings: warnings.value });

  isFileCaptured.value = true;
}

const isUnvalid = computed(() => {
  if (index?.value)
    return errorAndUnfieldedFormIndexes?.value?.includes(index?.value);
  return false;
})


/**
 * removing the error backlight by Mouse come over the form
 */
const isFocusIn = ref(false);

function onUpOfTheTarget() {
  isFocusIn.value = true;
};

// @ts-expect-error: TS is 
watch(() => [...errorAndUnfieldedFormIndexes?.value], newVal => {
  if (newVal.length)
    isFocusIn.value = false;
}, { immediate: true, deep: true });


</script>

<template>
  <div class="superwrapper" :class="[`custom-${itemId}-${form.id}`]">
    <div class="form-wrapper" :class="{ 'mx-[1rem]': !form.notMargin }" @mouseenter="onUpOfTheTarget">
      <div v-if="form.label">
        <span class="capitalize">{{ form.label }}</span>
        <span v-if="form.optional" class="text-[0.7rem] opacity-80"> (Optional)</span>
      </div>

      <div v-if="form.type === 'paragraph'" :class="{ title: form.isTitle }" class="content">
        {{ form.content }}
      </div>

      <div v-else-if="form.type === 'inputSelect' && form.label" :class="{ 'unvalid': isUnvalid && !isFocusIn }" class="pb-[0.35rem]">
        <select v-model="output" :disabled="isDisable" class="select-form">
          <option disabled value="">Select {{ form.label?.charAt(0).toUpperCase()+form.label?.slice(1)}}</option>
          <option 
            v-for="(set, ind) of form.options" 
            :key="ind + 'select'" 
            :value="set.value" 
            :disabled="isDisable"
          >
            {{ set.label }}
          </option>
        </select>
      </div>

      <div v-else-if="form.type === 'inputTextArea'" class="textarea-wrapper w-full"
        :class="{ 'unvalid': isUnvalid && !isFocusIn }">
        <textarea v-model="output" :disabled="isDisable" rows="6" maxlength="400" minlength="3"
          class="border border-gray-500 rounded-[6px] w-full"></textarea>
      </div>

      <div v-else>
      <!-- isFileCaptured && !warnings.attachmentType -->
        <div v-if="form.type" :class="{
          'unvalid': isUnvalid && !isFocusIn && HTMLinputTypeMatch[form.type] === 'file',
          'file-captured': false
        }" class="pb-[0.35rem]">
          <div class="input-container" :class="{}">
            <input 
              v-model="output" 
              :disabled="isDisable" 
              accept="'image/*" 
              :type="HTMLinputTypeMatch[form.type]"
              :id="htmlID" 
              :placeholder="form.placeholder || ''" 
              class="input-container__input"
              :class="{ 'unvalid': isUnvalid && !isFocusIn }" 
              @change="onFileHolder" 
            />
            <label :for="htmlID"
              :class="{ 'input-container__search-icon': form.icon === 'search', 
                        'cursor-not-allowed-imp': isDisable }"
            >
            </label>
          </div>
        </div>
      </div>

      <div>
        <div 
          v-for="(warning, key, ind) of warnings" 
          :key="ind + 'warning'" 
          class="warning pt-1 text-red-600 w-full"
        >
          {{ warning }}
        </div>
        <div v-show="!warnings.attachmentType && fileName" class="text-green-600">
          {{ $t('attached_file') }}: {{ fileName }}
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
      cursor: pointer;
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

      input[type="file"] {
        width: 0.1px;
        height: 0.1px;
        opacity: 0;
        overflow: hidden;
        position: absolute;
        z-index: -1;
      }

      &__search-icon {
        width: rem(20);
        height: rem(20);
        background: url(../assets/search.jpeg) no-repeat;
        background-size: contain;
        margin-right: rem(8);
        order: 3;
        margin-top: rem(4);
      }

      input[type="file"]~label {
        display: flex;
        width: 100%;
        border-radius: rem(4);
        cursor: pointer;
      }

      input[type="file"]~label::before {
        display: block;
        width: rem(40);
        height: 100%;
        content: '';
        padding-bottom: rem(36);
        background: url(../assets/att.jpg) no-repeat;
        background-size: contain;
        border-radius: rem(8);
      }

      input[type="file"]~label.cursor-not-allowed-imp {
        cursor: not-allowed !important;
      }

      input[type="file"] {
        width: 0.1px;
        height: 0.1px;
        opacity: 0;
        overflow: hidden;
        z-index: -1;
        cursor: none !important;
      }
    }
  }
}

.file-captured {
  border-bottom: $green 1px solid;
}

.unvalid {
  border-bottom: $red_faded 1px solid;
}
</style>
