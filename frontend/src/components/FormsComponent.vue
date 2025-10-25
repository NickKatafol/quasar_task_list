<script setup lang="ts">
import type { IOnFormCallHolder } from "src/types/InputFormTypes";
import type { IItem } from "src/types/ItemTypes";
import { computed, ref, watch } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
import { useTaskStore } from "src/stores/taskStore";
import { ETaskAPIs } from "src/types/TaskAPIs";
import { Notify } from "quasar";


const { activeItemId, componentProfileType } = defineProps<{
  activeItemId: IItem['id']
  componentProfileType: string
}>();

//0. import the specific Store and APIs.
let store: any = null
await import(`../stores/${componentProfileType.toLowerCase()}Store`)
  .then(st => store = st[`use${componentProfileType}Store`])
const STORE = store();

let API: any = null
await import(`../types/APIsTypes/${componentProfileType}APIs`)
  .then(api => API = api[`E${componentProfileType}APIs`])


//1. get an initial data down

const taskStore = useTaskStore();
const LOADING = computed(() => taskStore.loading);
const targetTask = ref<IItem | null>(null);

/**
 * retrive the targetTask
 */
watch(
  () => activeItemId,
  (newVal) => {
    targetTask.value = null
    targetTask.value = JSON.parse(JSON.stringify(taskStore.items.find(item => item.id === newVal)));

    //Push the header as a additional field on the top of the fields.
    targetTask.value?.fields.unshift({
      id: '1-0',
      type: 'paragraph',
      content: targetTask.value.name,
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

const disableStatuses = computed(() => taskStore.disableStatuses);


//2. interface adjusting
/**
 * is the Btn appeared
 */
const isParagraphOnlyOnThePage = computed<boolean>(() => {
  const formNames = new Set();

  if (targetTask.value)
    for (const item of targetTask.value.fields) {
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
function collectTheErrorsToTheMessage() {
  const formsIndexRequired = new Set<number>();
  const formsIndexOptional = new Set<number>();
  const formsIndexGetFielded = new Set<number>();
  const formsIndexError = new Set<number>();

  if (targetTask.value?.fields)
    for (let i = 0; i < targetTask.value.fields.length; i++) {
      // @ts-expect-error: This check has already been done above.
      if (!(targetTask.value?.fields[i].type === 'paragraph' || targetTask.value?.fields[i].optional))
        formsIndexRequired.add(i);
      if (targetTask.value?.fields[i]?.optional)
        formsIndexOptional.add(i);
    };

  for (const [formIndex, formResponse] of Object.entries(formResponseCollection.value)) {
    if (formResponse.val && !formResponse.formErrorCount)
      formsIndexGetFielded.add(formResponse.formIndex);
    if (formResponse.formErrorCount)
      formsIndexError.add(formResponse.formIndex);
  }

  const errorMessage = `you have ${formsIndexError.size} errors`;

  const unionErrorAndFielded = formsIndexError.union(formsIndexGetFielded);
  const requiredAndEmptyYet = formsIndexRequired.difference(unionErrorAndFielded);
  const emptyValueMessage = `you have ${requiredAndEmptyYet.size} unfilled fields`;

  warningMessage.value = `${formsIndexError.size ? errorMessage : ''} ${(formsIndexError.size && requiredAndEmptyYet.size) ? " & " : ""} ${requiredAndEmptyYet.size ? emptyValueMessage : ''}`;
  isSabmitAllowed.value = !(formsIndexError.size + requiredAndEmptyYet.size)

  const UnfieldedFormIndexes = formsIndexRequired.difference(formsIndexGetFielded);
  unionOfErrorAndUnfieldedFormIndexes.value = [...UnfieldedFormIndexes];
}

/**
 * Submiting the task up
 */
async function onFormSubmit() {
  collectTheErrorsToTheMessage();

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
  await taskStore.postItem(ETaskAPIs.getTask, targetTask.value.id, pureformResponseCollections)
    .then(isSuccess => {
      if (isSuccess && targetTask.value)
        taskStore.SET_DISABLE_STATUS({ taskId: targetTask.value.id, isDisable: true });
    });
}

const isBtnDisabled = computed(() => {
  if (targetTask?.value?.id)
    return taskStore.GET_DISABLE_STATUS(targetTask.value.id);
  return false;
});

</script>


<template>
  <div>
    <div v-if="!LOADING && targetTask">
      <div v-if="!LOADING && targetTask && targetTask.id && disableStatuses && unionOfErrorAndUnfieldedFormIndexes" 
            class="flex justify-between">
        <AI_InputForm 
          v-for="(form, ind) of targetTask.fields" :key="ind + targetTask.id" :form :taskId="targetTask.id"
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
