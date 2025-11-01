<script lang="ts">
export interface IItemDetailedByFormsProps {
  activeItemId: number
  pageId: string
  pathToPage: string
}

export interface IFormOutput {
  formIndex: number
  val: any
  warnings: IFormWarnings
};
export type IFormWarnings = Record<keyof IValidation, string>
export interface IValidation {
  min?: number
  max?: number
  acceptType?: UFileAcceptedImageType | 'image' | 'pdf'
}
type UFileAcceptedImageType = 'jpg' | 'jpeg' | 'gif' | 'webp' | 'svg';
</script>

<script setup lang="ts">
import { computed, ref } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
import { Notify } from "quasar";
import { collectTheErrorsToTheMessage } from "./utils/collectTheErrorsToTheMessage";

const { activeItemId, pageId, pathToPage } = defineProps<IItemDetailedByFormsProps>();

let useStore: any = null
await import(`${pathToPage}/stores/${pageId}Store`)
  .then(st => useStore = st[`use${pageId}Store`])
const STORE = useStore();

let API: any = null
await import(`${pathToPage}/APIsTypes/${pageId}APIs`)
  .then(api => API = api[`E${pageId}APIs`])


//1. get the data
const disableStatuses = computed(() => STORE.disableStatuses);

const targetItem = computed(() => {
  unionOfErrorAndUnfieldedFormIndexes.value[activeItemId] = [];
  return STORE.retriveItem(activeItemId);
})

function onFormCallHolder(formOutput: IFormOutput) {
  STORE.UPGRATE_ITEM({ activeItemId, formOutput });
};


//2. interface adjusting
/**
 * is the Btn appeared
 */
const isParagraphOnlyOnThePage = computed<boolean>(() => {
  const formNames = new Set();

  if (targetItem.value)
    for (const item of targetItem.value.fields) {
      formNames.add(item.type);
    };
  return formNames.has("paragraph") && formNames.size === 1;
});


//3. Submit 
const warningMessage = ref("");
const unionOfErrorAndUnfieldedFormIndexes = ref<Record<string, IFormOutput['formIndex'][]>>({});

/**
 * Submiting the item up
 */
async function onFormSubmit() {
  if (targetItem.value?.fields) {
    const { msg, unionOfWrong, isSabmitAllowed } = collectTheErrorsToTheMessage(targetItem.value.fields)
    warningMessage.value = msg
    unionOfErrorAndUnfieldedFormIndexes.value[String(activeItemId)] = unionOfWrong

    if (!isSabmitAllowed) {
      Notify.create({
        type: "negative",
        message: warningMessage.value,
      });
      return;
    }
  }

  // @ts-ignore: TS wrong
  await STORE.postItem(API.postItem, targetItem.value.id)
    .then((isSuccess: boolean) => {
      if (isSuccess && targetItem.value)
        STORE.SET_DISABLE_STATUS({ itemId: targetItem.value.id, isDisable: true });
    });
}

const isBtnDisabled = computed(() => {
  if (targetItem?.value?.id)
    return STORE.GET_DISABLE_STATUS(targetItem.value.id);
  return false;
});

</script>

<template>
  <div>
    <div v-if="targetItem">
      <div
        v-if="targetItem && targetItem.id && targetItem.fields && disableStatuses && unionOfErrorAndUnfieldedFormIndexes[activeItemId]"
        class="flex justify-between">
        <AI_InputForm v-for="(form, index) of targetItem.fields" 
          :key="index + (form.id || '-5-') + targetItem.id" 
          :content="form.content"
          :size="form.size"
          :params="{
            ...form, 
            index, 
            formId: form.id, 
            itemId: targetItem.id, 
            pageId, 
            disableStatuses,
          }" 
          :errorAndUnfieldedFormIndexes="unionOfErrorAndUnfieldedFormIndexes[activeItemId]"
          @form-calling="onFormCallHolder" />
      </div>

      <div v-if="!isParagraphOnlyOnThePage" class="flex mt-4">
        <q-btn :disable="isBtnDisabled" color="primary" class="ml-auto mr-[1rem] uppercase" @click="onFormSubmit">
          {{ $t(`${pageId}.submit`) }}
        </q-btn>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
