<script lang="ts">
// input
export interface IAI_InputFormProps {
  content?: Ucontent
  errorAndUnfieldedFormIndexes?: number[]
  disableStatuses?: Map<IAI_InputFormParams['itemId'], boolean>
  params?: IAI_InputFormParams
};

export type Ucontent = any 
export type ASize = Record<UViewportSize, UFieldSizeRange>
export interface IAI_InputFormParams {
  index?: number | undefined
  formId?: string | undefined
  itemId?: number | undefined
  pageId?: string | undefined
  type?: UFieldType 
  size?: ASize
  outMarginX?: string
  label?: string | undefined
  optional?: boolean | undefined
  options?: { value: string, label: string }[] | undefined     //for select
  validation?: IValidation | undefined
  placeholder?: string | undefined
  icon?: 'search' | 'attachment' | undefined
  isTitle?: boolean | undefined
  warnings?: IFormWarnings | undefined
}

// output
export interface IFormOutput {
  formIndex: number
  val: Ucontent
  warnings: IFormWarnings
};

//supported types
const HTMLinputTypeMatch = {
  'paragraph': 'paragraph',
  'inputText': 'text',
  'inputDocument': 'file',
  'inputSelect': 'select',
  'inputTextArea': 'textarea',
  text: 'text',
  file: 'file',
  select: 'select',
  textarea: 'textarea'
};

export type UFieldType = keyof typeof HTMLinputTypeMatch 
export type IFormWarnings = Record<keyof IValidation, string>
export interface IValidation {
  min?: number
  max?: number
  acceptType?: UFileAcceptedImageType | 'image' | UFileAcceptedDocType
}

type UViewportSize = 'xs' | 'sm' | 'md' | 'lg';
type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

const imgFormats = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'] as const
type UFileAcceptedImageType = typeof imgFormats[number]

const docFormats = ['pdf'] as const
type UFileAcceptedDocType = typeof docFormats[number]

const FD = new FormData()
type AFD = typeof FD
</script>


<script setup lang="ts">
import { setCSSUp } from 'src/utils/styleUtils';
import { computed, onUnmounted, Ref, ref, toRefs, watch } from 'vue';

//1. common
const pr = withDefaults(defineProps<IAI_InputFormProps>(), {
  content: '',
  errorAndUnfieldedFormIndexes: () => [],
  disableStatuses: () => new Map([[0, false]]),
  params: () => ({
    index: 0,
    formId: 'input',
    itemId: 0,
    type: 'inputText',
    size: { lg: 12, md: 12, sm: 12, xs: 12 },
    outMarginX: '1rem',
    label: '',
    optional: false,
    validation: undefined,
    placeholder: '',
    icon: undefined,
    pageId: '',
    warnings: { min: '', max: '', acceptType: '' }
  }),
})

const { content, errorAndUnfieldedFormIndexes, disableStatuses, params } = toRefs(pr)

const emits = defineEmits<{
  'form-calling': [pl: IFormOutput]
}>();

const htmlID = ref('');
if (params.value?.formId)
  htmlID.value = params.value.formId + params.value.index;


//2. CSS
const {styleEl}: {styleEl: Ref<HTMLStyleElement | null> } = params.value.size ? setCSSUp(params.value.size, params.value.itemId, params.value.formId) : {styleEl: ref(null)}

onUnmounted(() => {
  if (styleEl.value) {
    styleEl.value.remove();
    styleEl.value = null;
  }
})


//3. Validation
const warnings = ref<IFormOutput['warnings']>({ min: '', max: '', acceptType: '' });

const isUnvalid = computed(() => {
  if (params.value.index && errorAndUnfieldedFormIndexes.value)
    return errorAndUnfieldedFormIndexes.value?.includes(params.value.index);
  return false;
})

/**
 * removing the error backlight by Mouse come over the form
 */
const isFocusIn = ref(false);

function onUpOfTheTarget() {
  isFocusIn.value = true;
};

if(errorAndUnfieldedFormIndexes.value)
  watch(() => [...errorAndUnfieldedFormIndexes.value], newVal => {
    if (newVal.length)
      isFocusIn.value = false;
  }, { immediate: true, deep: true });



//4. Settings
/**
 * make the forms desabled
 */
const isDisable = computed<boolean>(() => {
  if (params.value.itemId && disableStatuses.value)
    return !!disableStatuses.value.get(params.value.itemId);
  return false;
});


//5. Data output
const output = computed<string>({
  get() {
    if (params.value.warnings) 
      warnings.value = params.value.warnings

    if (!(params.value.type === 'inputDocument' || params.value.type === 'file'))
      return content.value;
    else {
      if (content.value) {
        isFileCaptured.value = true;
        fileName.value = content.value.get('file').name;
      } else {
        isFileCaptured.value = false;
        fileName.value = '';
      }
      return '';
    }
  },
  set(val) {
    if (!(params.value.type === 'inputDocument' || params.value.type === 'file')) {
      if (params.value?.validation?.min && typeof val === 'string') {
        if (val?.length < params.value?.validation?.min && val?.length > 0)
          warnings.value.min = `minimum line length: ${params.value.validation?.min} characters`;
        else
          warnings.value.min = '';
      }

      if (params.value?.validation?.max && typeof val === 'string') {
        if (val?.length > params.value.validation?.max)
          warnings.value.max = `maximum line length: ${params.value.validation?.max} characters`;
        else
          warnings.value.max = '';
      }

      if (params.value.index != null)
        emits('form-calling', { formIndex: params.value.index, val, warnings: warnings.value });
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

  let allowedFileTypes: Readonly<string[]> = [];
  
  if ([...imgFormats, 'image'].includes(params.value.validation?.acceptType || 'notUndefinet')) 
    allowedFileTypes = imgFormats;
  // @ts-expect-error: ts
  if (docFormats.includes(params.value.validation?.acceptType || 'notUndefinet')) 
    allowedFileTypes = docFormats;

  if (!allowedFileTypes.includes(fileType))
    warnings.value.acceptType = `Get allowed only ${allowedFileTypes.join(', ')}. Not the ${fileType}.`;
  else {
    warnings.value.acceptType = '';
    fd = new FormData();
    fd.append('file', target.files[0]);
  }

  if (params.value.index != null)
    emits('form-calling', { formIndex: params.value.index, val: warnings.value.acceptType ? null : fd, warnings: warnings.value });

  isFileCaptured.value = true;
}



</script>

<template>
  <div class="superwrapper" :class="[`custom-${params.itemId || params.formId}-${params.formId}`]">
    <div class="form-wrapper" :style="{ 'margin': `0 ${params.outMarginX}`, }" @mouseenter="onUpOfTheTarget">
      <div v-if="params.label">
        <span class="capitalize">{{ params.label }}</span>
        <span v-if="params.optional" class="text-[0.7rem] opacity-80"> (Optional)</span>
      </div>

      <div v-if="params.type === 'paragraph'" :class="{ title: params.isTitle }" class="content">
        {{ content }}
      </div>

      <div v-else-if="(params.type === 'inputSelect' || params.type === 'select') && params.label" :class="{ 'unvalid': isUnvalid && !isFocusIn }"
        class="pb-[0.35rem]">
        <select v-model="output" :disabled="isDisable" class="select-form">
          <option disabled value="">Select {{ params.label?.charAt(0).toUpperCase() + params.label?.slice(1) }}</option>
          <option 
            v-for="(set, ind) of params.options" 
            :key="ind + 'select'" 
            :value="set.value" 
            :disabled="isDisable"
          >
            {{ set.label }}
          </option>
        </select>
      </div>

      <div v-else-if="params.type === 'inputTextArea' || params.type === 'textarea'" class="textarea-wrapper w-full"
        :class="{ 'unvalid': isUnvalid && !isFocusIn }">
        <textarea 
          v-model="output" 
          :disabled="isDisable" 
          rows="6" 
          maxlength="400" 
          minlength="3"
          class="border border-gray-500 rounded-[6px] w-full"></textarea>
      </div>

      <div v-else>
        <div v-if="params.type"
          :class="{ 'unvalid': isUnvalid && !isFocusIn && HTMLinputTypeMatch[params.type] === 'file' }"
          class="pb-[0.35rem]">
          <div class="input-container" :class="{}">
            <input 
              v-model="output" 
              :disabled="isDisable" 
              accept="image/*" 
              :type="HTMLinputTypeMatch[params.type]"
              :id="htmlID" 
              :placeholder="params.placeholder || ''" 
              class="input-container__input"
              :class="{ 'unvalid': isUnvalid && !isFocusIn }"
              @change="onFileHolder" 
            />
            <label :for="htmlID" :class="{
              'input-container__search-icon': params.icon === 'search',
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
        <div v-if="!warnings?.acceptType && fileName && params.pageId" class="text-green-600">
          {{ $t(`${params.pageId}.attached_file`) }}: {{ fileName }}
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
        background: url(../assets/imgs/search.jpeg) no-repeat;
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
        background: url(../assets/imgs/att.jpg) no-repeat;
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

.unvalid {
  border-bottom: $red_faded 1px solid;
}
</style>
