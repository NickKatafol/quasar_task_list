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
 * targetTask get refreshed by new props data
 */
watch(
  () => activeTaskId,
  async (newVal) => {
    targetTask.value = taskStore.items.find(item => item.id === newVal)

    if (targetTask.value)
      refreshFormDataThroughOut(targetTask.value, [
        ["isDisabled", false],
        ["content", ""],
      ]);
  },
  { immediate: true }
);

/**
 * all the fields correctiong
 * @param {Pick<ITaskItem, 'fields'>} the fields key of the task
 * @param {keyValue[]} key and value to fix
 */
type TKeyValue = [string, any];
function refreshFormDataThroughOut({ fields }: ITaskItem, keyValueArr: TKeyValue[]) {
  for (const form of fields) {
    // @ts-expect-error: TS is smart too mach
    for (let i; i < keyValueArr.length; i++) {
      // @ts-expect-error: TS is smart too mach
      form[keyValueArr[i][0]] = keyValueArr[i][1];
    }
  }
}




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
const formDataCollection = ref<{ [key: string]: any }>({});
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
    if (!val.val) emptyValueCount++;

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
  warningMessage.value = `${errorCountMessage} ${errorCountMessage && emptyValueCountMessage ? " , " : ""
    } ${emptyValueCountMessage}`;
}

function onFormCallHolder({ formIndex, val, formErrorCount }: IOnFormCallHolder) {
  formDataCollection.value[formIndex] = { formIndex, val, formErrorCount };
}

/**
 * Submiting the task up
 */
async function onFormSubmit() {
  // collectTheErrorsToTheMessage()

  if (warningMessage.value) {
    Notify.create({
      type: "negative",
      message: warningMessage.value,
    });
    return;
  }

  // @ts-expect-error: TS is smart too mach
  await taskStore.postItem(ETaskAPIs.getTask, targetTask.value.id, formDataCollection.value)
    .then((isSuccess) => {
      if (isSuccess && targetTask.value) {
        taskStore.SET_DISABLE_STATUS({taskId: targetTask.value.id, isDisable: true})
      }
    })
    .catch((e) => {
      console.error(e);
    });
}

const isBtnDisabled = computed(() => {
  if (targetTask?.value?.id)
    return taskStore.GET_DISABLE_STATUS(targetTask.value.id)
  return false
})


console.log('RELOAD THE PAGE')

// refreshFormDataThroughOut(targetTask.value, [["isDisabled", true]]);        ?? delet it totaly?




</script>

<template>
  <div>
    <div v-if="!LOADING && targetTask">
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex justify-between" v-if="!LOADING && targetTask">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'ai-if'" :form :taskId="targetTask.id"
          :index="ind" @form-calling="onFormCallHolder" />
      </div>

      <div>formDataCollection === {{ formDataCollection }}</div>

      <div v-if="!isParagraphOnlyOnThePage" class="flex mt-4">
        <q-btn :disable="isBtnDisabled" color="primary" label="submit" class="ml-auto left-0 uppercase"
          @click="onFormSubmit" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
