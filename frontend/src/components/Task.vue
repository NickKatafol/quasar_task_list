<script setup lang="ts">
import type { IOnFormCallHolder } from "src/types/InputFormTypes";
import type { ITaskItem, ITaskItemField } from "src/types/TaskTypes";
import { computed, ref, watch, nextTick } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
import { useTaskStore } from "src/stores/taskStore";
import { ETaskAPIs } from "src/types/TaskAPIs";
import { Notify } from "quasar";

console.log('===Task_Page get reloaded ===')

//1. get initial data
const { activeTaskId } = defineProps<{
  activeTaskId: ITaskItem['id']
}>();

const taskStore = useTaskStore();
const LOADING = computed(() => taskStore.loading);
const isLoaded = ref(false);
const targetTask = ref<ITaskItem>()
// const targetTask = ref<ITaskItem | undefined>({
//   id: 1,
//   name: "Onboarding Introduction",
//   subHeading: "A brief introduction to the tasks required.",
//   requiresSubmit: false,
//   status: "completed",
//   fields: [
//     {
//       label: "middle name",
//       optional: false,
//       content: "",
//       id: "filterForms",
//       type: "inputText",
//       validation: {
//         min: 3,
//         max: 300,
//       },
//       size: {
//         lg: 3,
//         md: 3,
//         sm: 3,
//         xs: 3,
//       },
//       isDisabled: false,
//     },
//   ],
// });

/**
 * 
 * targetTask get refreshed by new props data
 */
watch(
  () => activeTaskId,
  async (newVal) => {
    isLoaded.value = false;
    targetTask.value = taskStore.items.find(item => item.id === newVal)

    if(targetTask.value)
    refreshFormDataThroughOut(targetTask.value, [
      ["isDisabled", false],
      ["content", ""],
    ]);

    await nextTick(() => {
      rerenderingKey.value += 111;
      isLoaded.value = true;
    });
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

  if(targetTask.value)
  for (const item of targetTask.value.fields) {
    formNames.add(item.type);
  }
  return formNames.has("paragraph") && formNames.size === 1;
});




//3. Submit support
const formDataCollection = ref({}); // The Map will be better. For next improvement.
const warningMessage = ref("");
const isBtnDisabled = ref(false);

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
    // @ts-expect-error: Temporary workaround
    if (!val.val) emptyValueCount++;

    //error value
    // @ts-expect-error: Temporary workaround
    errorCount += val.formErrorCount;
  }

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
  warningMessage.value = `${errorCountMessage} ${
    errorCountMessage && emptyValueCountMessage ? " , " : ""
  } ${emptyValueCountMessage}`;
}

function onFormCallHolder({ formIndex, val, formErrorCount }: IOnFormCallHolder) {
  formDataCollection.value[formIndex] = { formIndex, val, formErrorCount };
}

async function onFormSubmit() {
  // collectTheErrorsToTheMessage()                   <<<<<<<<<<<<<<<<<<<<<<<<<<<

  if (warningMessage.value) {
    Notify.create({
      type: "negative",
      message: warningMessage.value,
    });
    return;
  }

  await taskStore
    // @ts-expect-error: TS is smart too mach
    .postItem(ETaskAPIs.getTask, targetTask.value.id, formDataCollection.value)
    .then((isSuccess) => {
      if (isSuccess) {
        refreshFormDataThroughOut(targetTask.value, [["isDisabled", true]]);
        isBtnDisabled.value = true;
        rerenderingKey.value += 1;
      }
    })
    .catch((e) => {
      console.error(e);
    });
}

const rerenderingKey = ref("5");
</script>


<template>
  <div>
  <div>isLoaded === {{ isLoaded }}</div>
  <div>LOADING ==== {{ LOADING }}</div>
  <div>rerenderingKey ==== {{ rerenderingKey }}</div>

    <div v-if="isLoaded && !LOADING && targetTask" :key="rerenderingKey">
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex justify-between" v-if="isLoaded && !LOADING && targetTask" :key="rerenderingKey + '5'">
        <AI_InputForm
          v-for="(form, ind) of targetTask.fields"
          :key="ind + rerenderingKey"
          class="mt-2"
          :form
          :index="ind"
          @form-calling="onFormCallHolder"
        />
      </div>
      <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />


      <div>formDataCollection === {{ formDataCollection }}</div>

      <div v-if="!isParagraphOnlyOnThePage" class="flex mt-4">
        <q-btn
          :disable="isBtnDisabled"
          color="primary"
          label="submit"
          class="ml-auto left-0 uppercase"
          @click="onFormSubmit"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
