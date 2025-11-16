<script lang="ts">
export interface IItemDetailedByFormsProps {
  activeItemId: number
  pageId: string
  pathToPage: string
}

export interface IFormOutput_IDByForms {
  formIndex: number
  val: any
  warning: string
}
</script>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Notify } from "quasar";
import { collectTheErrorsToTheMessage } from "../utils/collectTheErrorsToTheMessage";

const { activeItemId, pageId, pathToPage } = defineProps<IItemDetailedByFormsProps>();

let useStore: any = null
await import(`${pathToPage}/stores/${pageId}Store`)
  .then(st => useStore = st[`use${pageId}Store`])
const STORE = useStore();

let API: any = null
await import(`${pathToPage}/APIsTypes/${pageId}APIs`)
  .then(api => API = api[`E${pageId}APIs`])


//1. get the data
const targetItem = computed(() => {
  if(activeItemId && activeItemId > 0) {
    unionOfErrorAndUnfieldedFormIndexes.value[activeItemId] = [];
    return STORE.RETRIEVE_ITEM(activeItemId);
  } else
  return null
})

const warningMessage = ref("");
const disableStatuses = computed(() => STORE.disableStatuses);
const unionOfErrorAndUnfieldedFormIndexes = ref<Record<string, IFormOutput_IDByForms['formIndex'][]>>({});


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
/**
 * Submiting the item up
 */
async function onFormSubmit() {
  if (targetItem.value?.fields) {
    const { msg, unionOfWrong } = collectTheErrorsToTheMessage(targetItem.value.fields)
    warningMessage.value = msg
    unionOfErrorAndUnfieldedFormIndexes.value[String(activeItemId)] = unionOfWrong

    if (unionOfWrong.length) {
      Notify.create({
        type: "negative",
        message: warningMessage.value,
      });
      return;
    }
  }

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
      <div class="flex justify-between">
        <slot class="flex justify-between" 
          :fields="targetItem.fields"
          :targetItemId="targetItem.id"
          :disableStatuses
          :errorAndUnfieldedFormIndexes="unionOfErrorAndUnfieldedFormIndexes[activeItemId]"
        >
        </slot>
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




