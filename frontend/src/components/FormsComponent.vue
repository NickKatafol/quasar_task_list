<script setup lang="ts">
import type { IOnFormCallHolder } from "src/types/InputFormTypes";
import type { IItem, IItemField } from "src/types/ItemTypes";
import { computed, ref, watch } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
import { Notify } from "quasar";

const { activeItemId, componentProfileType } = defineProps<{
  activeItemId: IItem['id']
  componentProfileType: string
}>();

//0. import the specific Store and APIs.
let useStore: any = null
await import(`../stores/${componentProfileType.toLowerCase()}Store`)
  .then(st => useStore = st[`use${componentProfileType}Store`])
const STORE = useStore();

let API: any = null
await import(`../types/APIsTypes/${componentProfileType}APIs`)
  .then(api => API = api[`E${componentProfileType}APIs`])


//1. get an initial data down
const LOADING = computed(() => STORE.loading);
const targetItem = ref<IItem | null>(null);

/**
 * retrive the targetItem
 */
watch(
  () => activeItemId,
  (newVal) => {
    targetItem.value = null
    targetItem.value = STORE.items.find((item: IItem) => item.id === newVal);

    //Push the header as a additional field on the top of the fields.
    targetItem.value?.fields.unshift({
      id: '1-0',
      type: 'paragraph',
      content: targetItem.value.name,
      size: {
        lg: 12,
        md: 12,
        sm: 12,
        xs: 12,
      },
      isTitle: true
    });
  },
  { immediate: true }
);

const disableStatuses = computed(() => STORE.disableStatuses);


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


//3. Submit support
const formResponseCollection = ref<Record<string, IOnFormCallHolder>>({});
const isSabmitAllowed = ref(false);
const warningMessage = ref("");
const unionOfErrorAndUnfieldedFormIndexes = ref<IOnFormCallHolder['formIndex'][]>([]);


function onFormCallHolder({ formIndex, val, formErrorCount, isOptional }: IOnFormCallHolder) {
  formResponseCollection.value[formIndex] = { formIndex, val, formErrorCount, isOptional };
};

/**
 * collect the form errors to a message
 */
function collectTheErrorsToTheMessage(fields: IItemField[]) {
  const formsIndexRequired = new Set<number>();
  const formsIndexOptional = new Set<number>();
  const formsIndexGetFielded = new Set<number>();
  const formsIndexError = new Set<number>();
  let msg = ''
  let unionOfWrong: number[] = []

  if (fields)
    for (let i = 0; i < fields.length; i++) {
      // @ts-expect-error: This check has already been done above.
      if (!(fields[i].type === 'paragraph' || fields[i].optional))
        formsIndexRequired.add(i);
      if (fields[i]?.optional)
        formsIndexOptional.add(i);
    };

  for (const [formIndex, formResponse] of Object.entries(formResponseCollection.value)) {
    if (formResponse.val && !formResponse.formErrorCount)
      formsIndexGetFielded.add(formResponse.formIndex);
    if (formResponse.formErrorCount)
      formsIndexError.add(formResponse.formIndex);
  }

  const errorMessage = `you have ${formsIndexError.size} ${formsIndexError.size === 1 ? 'error' : 'errors'}`;

  const unionErrorAndFielded = formsIndexError.union(formsIndexGetFielded);
  const requiredAndEmptyYet = formsIndexRequired.difference(unionErrorAndFielded);
  const emptyValueMessage = `you have ${requiredAndEmptyYet.size} unfilled ${requiredAndEmptyYet.size === 1 ? 'field' : 'fields'}`;  

  msg = `${formsIndexError.size ? errorMessage : ''} ${(formsIndexError.size && requiredAndEmptyYet.size) ? " & " : ""} ${requiredAndEmptyYet.size ? emptyValueMessage : ''}`;
  isSabmitAllowed.value = !(formsIndexError.size + requiredAndEmptyYet.size)

  const UnfieldedFormIndexes = formsIndexRequired.difference(formsIndexGetFielded);
  unionOfWrong = [...UnfieldedFormIndexes];

  return {msg, unionOfWrong}
}

/**
 * Submiting the item up
 */
async function onFormSubmit() {
  if(targetItem.value?.fields){
    const {msg, unionOfWrong} = collectTheErrorsToTheMessage(targetItem.value.fields)
    warningMessage.value = msg
    unionOfErrorAndUnfieldedFormIndexes.value = unionOfWrong
  }
    
  if (!isSabmitAllowed.value) {
    Notify.create({
      type: "negative",
      message: warningMessage.value,
    });
    return;
  }

  //delete the unnessesary fields "formErrorCount" & isOptional
  const pureformResponseCollections = [];

  for (const [key, val] of Object.entries(formResponseCollection.value)) {
    const { formErrorCount, isOptional, ...pureformResponseCollection } = val;
    pureformResponseCollections.push(pureformResponseCollection);
  };

  // @ts-expect-error: TS is smart too mach
  await STORE.postItem(API.postItem, targetItem.value.id, pureformResponseCollections)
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
    <div v-if="!LOADING && targetItem">
      <div v-if="!LOADING && targetItem && targetItem.id && disableStatuses && unionOfErrorAndUnfieldedFormIndexes" 
            class="flex justify-between">
        <AI_InputForm 
          v-for="(form, ind) of targetItem.fields" :key="ind + targetItem.id" :form :itemId="targetItem.id"
          :index="ind" :disableStatuses :unionOfErrorAndUnfieldedFormIndexes @form-calling="onFormCallHolder" />
      </div>

      <div v-if="!isParagraphOnlyOnThePage" class="flex mt-4">
        <q-btn :disable="isBtnDisabled" color="primary" class="ml-auto mr-[1rem] uppercase" @click="onFormSubmit">
          {{ $t("submit") }}
        </q-btn>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
