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
import { callImport } from "src/utils/callImport";

const { activeItemId, pageId, pathToPage } = defineProps<IItemDetailedByFormsProps>();

let STORE = ref()
callImport(
  `${pathToPage}/stores/${pageId}Store`, 
  (module) => {STORE.value = module[`use${pageId}Store`]()}
)

let API = ref()
callImport(
  `${pathToPage}/APIsTypes/${pageId}APIs`, 
  (module) => {API.value = module[`E${pageId}APIs`]}
)


//1. get the data
const targetItem = computed(() => {
  if(activeItemId && activeItemId > 0 && STORE.value) {
    unionOfErrorAndUnfieldedFormIndexes.value[activeItemId] = [];
    return STORE.value.RETRIEVE_ITEM(activeItemId);
  } else
  return null
})

const warningMessage = ref("");
const disableStatuses = computed(() => STORE.value.disableStatuses);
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
function onFormSubmit() {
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

  STORE.value.postItem(API.value.postItem, targetItem.value.id)
    .then((isSuccess: boolean) => {
      if (isSuccess && targetItem.value)
        STORE.value.SET_DISABLE_STATUS({ itemId: targetItem.value.id, isDisable: true });
    });
}

const isBtnDisabled = computed(() => {
  if (targetItem?.value?.id)
    return STORE.value.GET_DISABLE_STATUS(targetItem.value.id);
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




