<script lang="ts">
// input
export interface IAI_InputFormProps {
  content?: any;
  errorAndUnfieldedFormIndexes?: number[];
  disableStatuses?: Map<IAI_InputFormParams["itemId"], boolean>;
  params?: IAI_InputFormParams;
}

export interface IAI_InputFormParams {
  content?: any;
  index?: number | undefined;
  formId?: string | undefined;
  id?: string | undefined;
  itemId?: number | undefined;
  pageId?: string | undefined;
  type: UFieldType;
  size?: Record<UViewportSize, UFieldSizeRange>;
  formMarginX?: string;
  label?: string | undefined;
  optional?: boolean | undefined;
  options?: { value: string; label: string }[] | undefined;
  validator?: ((val: any) => string) | undefined;
  placeholder?: string | undefined;
  icon?: "search" | "attachment" | undefined;
  isTitle?: boolean | undefined;
  warning?: string | undefined;
  UPGRADE_ITEM: ((v: any) => void) | undefined;
}

// output
export interface IFormOutput {
  formIndex: number;
  val: any;
  warning: string;
}

//support types
const HTMLinputType = ["paragraph", "text", "file", "select", "textarea"] as const;
export type UFieldType = typeof HTMLinputType[number];

type UViewportSize = "xs" | "sm" | "md" | "lg";
type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
</script>

<script setup lang="ts">
import { setCSSUp } from 'src/utils/styleUtils';
import { computed, nextTick, onUnmounted, ref, type ShallowRef, shallowRef, toRefs, watch } from 'vue';

//1. common
const pr = withDefaults(defineProps<IAI_InputFormProps>(), {
  content: '',
  errorAndUnfieldedFormIndexes: () => [],
  disableStatuses: () => new Map([[0, false]]),
  params: () => ({
    index: 0,
    formId: 'input',
    itemId: 0,
    pageId: '',
    type: 'text',
    size: { lg: 12, md: 12, sm: 12, xs: 12 },
    formMarginX: '1rem',
    label: '',
    optional: false,
    validator: (val) => '',
    acceptType: [],
    placeholder: '',
    icon: undefined,
    warning: '',
    UPGRADE_ITEM: undefined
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
const {styleEl}: {styleEl: ShallowRef<HTMLStyleElement | null> } = params.value.size ? setCSSUp(params.value.size, params.value.itemId, params.value.formId) : {styleEl: shallowRef(null)}

onUnmounted(() => {
  if (styleEl.value) {
    styleEl.value.remove();
    styleEl.value = null;
  }
})


//3. Validation
const warning = ref<IFormOutput['warning']>('');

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
const buffer = ref('')
const output = computed<string>({
  get(oldVal) {
    if (params.value.warning)
      warning.value = params.value.warning

    if (params.value.type !== 'file')
      return buffer.value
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
  async set(val_) {
    if (params.value.type !== 'file') {
      let val = val_

      //active validation for a start space
      buffer.value = val
      val = val.replace(/^ +/, '')
      await nextTick()
      buffer.value = val

      if(params.value.validator)
        warning.value = params.value.validator(val);
      if (params.value.index != null)
        if(params.value.UPGRADE_ITEM)
          params.value.UPGRADE_ITEM({ formIndex: params.value.index, val, warning: warning.value })
        else
          emits('form-calling', { formIndex: params.value.index, val, warning: warning.value });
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


  if(params.value.validator)
    warning.value = params.value.validator(target.files[0]);

  if (!warning.value) {
    fd = new FormData();
    fd.append('file', target.files[0]);
  }

  if (params.value.index != null)
    if(params.value.UPGRADE_ITEM)
      params.value.UPGRADE_ITEM({
        formIndex: params.value.index,
        val: warning.value ? null : fd,
        warning: warning.value
      })
    else
      emits('form-calling', {
        formIndex: params.value.index,
        val: warning.value ? null : fd,
        warning: warning.value
      });

  isFileCaptured.value = true;
}
</script>

<template>
  <div
    class="superwrapper"
    :class="[`custom-${params.itemId || params.formId}-${params.formId}`]"
  >
    <div
      class="form-wrapper"
      :style="{ margin: `0 ${params.formMarginX}` }"
      @mouseenter="onUpOfTheTarget"
    >
      <div v-if="params.label">
        <span class="capitalize">{{ params.label }}</span>
        <span v-if="params.optional" class="text-[0.7rem] opacity-80"> (Optional)</span>
      </div>

      <div
        v-if="params.type === 'paragraph'"
        :class="{ title: params.isTitle }"
        class="content"
      >
        {{ content }}
      </div>

      <div
        v-else-if="params.type === 'select' && params.label"
        :class="{ unvalid: isUnvalid && !isFocusIn }"
        class="pb-[0.35rem]"
      >
        <select v-model="output" :disabled="isDisable" class="select-form">
          <option disabled value="">
            Select {{ params.label?.charAt(0).toUpperCase() + params.label?.slice(1) }}
          </option>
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

      <div
        v-else-if="params.type === 'textarea'"
        class="textarea-wrapper w-full"
        :class="{ unvalid: isUnvalid && !isFocusIn }"
      >
        <textarea
          v-model="output"
          :disabled="isDisable"
          rows="6"
          maxlength="400"
          minlength="3"
          class="border border-gray-500 rounded-[6px] w-full"
        ></textarea>
      </div>

      <div v-else>
        <div
          v-if="params.type"
          :class="{ unvalid: isUnvalid && !isFocusIn && params.type === 'file' }"
          class="pb-[0.35rem]"
        >
          <div class="input-container">
            <input
              :id="htmlID"
              v-model="output"
              :disabled="isDisable"
              accept="image/*"
              :type="params.type"
              :placeholder="params.placeholder || ''"
              class="input-container__input"
              :class="{ unvalid: isUnvalid && !isFocusIn }"
              @change="onFileHolder"
            />
            <label
              :for="htmlID"
              :class="{
                'input-container__search-icon': params.icon === 'search',
                'cursor-not-allowed-imp': isDisable,
              }"
            >
            </label>
          </div>
        </div>
      </div>

      <div>
        <div class="warning pt-1 text-red-600 w-full">
          {{ warning }}
        </div>
        <div v-if="!warning && params.pageId && fileName" class="text-green-600">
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

      input[type="file"] ~ label {
        display: flex;
        width: 100%;
        border-radius: rem(4);
        cursor: pointer;
      }

      input[type="file"] ~ label::before {
        display: block;
        width: rem(40);
        height: 100%;
        content: "";
        padding-bottom: rem(36);
        background: url(../assets/imgs/att.jpg) no-repeat;
        background-size: contain;
        border-radius: rem(8);
      }

      input[type="file"] ~ label.cursor-not-allowed-imp {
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
