<script setup lang="ts">
import type { IOnFormCallHolder } from "src/types/InputFormTypes";
import type { ITaskItem } from "src/types/TaskTypes";
import { computed, ref, watch } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
import { useTaskStore } from "src/stores/taskStore";
import { ETaskAPIs } from "src/types/TaskAPIs";
import { Notify } from "quasar";

//1. get initial data
const { activeTaskId } = defineProps<{
  activeTaskId: ITaskItem['id']
}>();

const taskStore = useTaskStore();
const LOADING = computed(() => taskStore.loading);
const targetTask = ref<ITaskItem>()

/**
 * retrive the targetTask
 */
watch(
  () => activeTaskId,
  (newVal) => {
    targetTask.value = JSON.parse(JSON.stringify(taskStore.items.find(item => item.id === newVal)))

    //Push the header as the additional field on the top into the fields.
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
    })
  },
  { immediate: true }
);

const disableStatuses = computed(() => taskStore.disableStatuses)


//2. interface adjusting
/**
 * is the Btn appeared
 */
const isParagraphOnlyOnThePage = computed<boolean>(() => {
  const formNames = new Set();

  if (targetTask.value)
    for (const item of targetTask.value.fields) {
      formNames.add(item.type);
    }
  return formNames.has("paragraph") && formNames.size === 1;
});




//3. Submit support
const formDataCollection = ref<Record<string, IOnFormCallHolder>>({});
const warningMessage = ref("");

/**
 * collect the form errors to a message
 */
function collectTheErrorsToTheMessage() {
  let errorCount = 0;
  let emptyValueCount = 0;
  let totalFieldCount = 0;
  let errorCountMessage = "";
  let emptyValueCountMessage = "";

  for (const [key, val] of Object.entries(formDataCollection.value)) {
    //emty value
    if (!val.val && key) emptyValueCount++;

    //error value
    errorCount += val.formErrorCount;
  }

  if (targetTask.value)
    for (const field of targetTask.value.fields) {
      if (field.type !== "paragraph") totalFieldCount++;
    }

  const untouchedFormCount =
    totalFieldCount - Object.keys(formDataCollection.value).length;

  errorCountMessage = errorCount ? `you have ${errorCount} errors` : "";
  emptyValueCountMessage =
    emptyValueCount || untouchedFormCount
      ? `you have ${emptyValueCount + untouchedFormCount} unfilled fields`
      : "";

  if (errorCountMessage || emptyValueCountMessage)
    warningMessage.value = `${errorCountMessage} ${(errorCountMessage && emptyValueCountMessage) ? " , " : ""
      } ${emptyValueCountMessage}`;
}

function onFormCallHolder({ formIndex, val, formErrorCount, isOptional }: IOnFormCallHolder) {
  formDataCollection.value[formIndex] = { formIndex, val, formErrorCount, isOptional };
}

/**
 * Submiting the task up
 */
async function onFormSubmit() {
  collectTheErrorsToTheMessage()

  if (warningMessage.value) {
    Notify.create({
      type: "negative",
      message: warningMessage.value,
    });
    warningMessage.value = ''
    return;
  }

  //delete the unnessesary field "formErrorCount"
  const pureFormDataCollections: Omit<IOnFormCallHolder, 'formErrorCount' & 'isOptional'>[] = []

  for (const [key, val] of Object.entries(formDataCollection.value)) {
    const { formErrorCount, isOptional, ...pureFormDataCollection } = val
    pureFormDataCollections.push(pureFormDataCollection)
  }

  // @ts-expect-error: TS is smart too mach
  await taskStore.postItem(ETaskAPIs.getTask, targetTask.value.id, pureFormDataCollections)
    .then(isSuccess => {
      if (isSuccess && targetTask.value)
        taskStore.SET_DISABLE_STATUS({ taskId: targetTask.value.id, isDisable: true })
    })
}

const isBtnDisabled = computed(() => {
  if (targetTask?.value?.id)
    return taskStore.GET_DISABLE_STATUS(targetTask.value.id)
  return false
})

</script>

<template>
  <div>
    <div v-if="!LOADING && targetTask">
      <div class="flex justify-between" v-if="!LOADING && targetTask">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'ai-if'" :form :taskId="targetTask.id"
          :index="ind" :disableStatuses @form-calling="onFormCallHolder" />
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
