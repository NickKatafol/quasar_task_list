<script setup lang="ts">
import type { IOnFormCallHolder } from 'src/types/InputFormTypes';
import { ITaskItem } from 'src/types/TaskTypes';
import { computed, ref, watch } from 'vue';
import AI_InputForm from "./AI_InputForm.vue";
import { useTaskStore } from 'src/stores/taskStore';
import { ETaskAPIs } from 'src/types/TaskAPIs';
import { Notify } from 'quasar';
import { nextTick } from 'process';

//1. get initial data
const { targetTask: targetTask_ } = defineProps<{
  targetTask: ITaskItem
}>();

const targetTask = ref<ITaskItem>({
  id: 1,
  name: "Onboarding Introduction",
  subHeading: "A brief introduction to the tasks required.",
  requiresSubmit: false,
  status: "completed",
  fields: [
    {
      content: "",
      id: "filterForms",
      type: "inputText",
      validation: {
        min: 3,
        max: 300,
      },
      size: {
        lg: 12,
        md: 12,
        sm: 12,
        xs: 12,
      },
      isDisabled: false
    },
  ],
})

/**
 * all the fields correction
 * @param {Pick<ITaskItem, 'fields'>} the fields key of the task
 * @param {keyValue[]} key and value to fix
 */
type TKeyValue = [string, any]
function refreshFormDataThroughOut ({fields}: Pick<ITaskItem, 'fields'>, keyValueArr: TKeyValue[]) {
  for(let form of fields) {
    // @ts-expect-error: TS is smart too mach
    for(let i; i < keyValueArr.length; i++) {
      // @ts-expect-error: TS is smart too mach
      form[keyValueArr[i][0]] = keyValueArr[i][1]
    }
  }
}

const showUp = ref(false)
/**
 * targetTask get refreshed by new props data
 */
watch(() => targetTask_, async newVal => {
  showUp.value = false
  targetTask.value = newVal
  refreshFormDataThroughOut(targetTask.value, [['isDisabled', false], ['content', '']])

  await nextTick(() => {
    rerenderingKey.value += 1
    showUp.value = true
  })
}, {immediate: true})




//2. interface adjusting
/**
 * is the Btn appeared
 */
const isParagraphOnly = computed<boolean>(() => {
  const formNames = new Set();
  for (let item of targetTask.value.fields) {
    formNames.add(item.type);
  };
  return formNames.has('paragraph') && formNames.size === 1;
});


//3. Submit support
const taskStore = useTaskStore();
const formDataCollection = ref({});  // The Map will be better. For next improvement.
const warningMessage = ref('');
const isBtnDisabled = ref(false);

/**
 * collect the form errors to a message
 */
function collectTheErrorsToTheMessage() {
  let errorCount = 0;
  let emptyValueCount = 0;
  let totalFieldCount = 0;
  let errorCountMessage = '';
  let emptyValueCountMessage = '';

  for (let [key, val] of Object.entries(formDataCollection.value)) {
    //emty value
    // @ts-expect-error: Temporary workaround
    if (!val.val)
      emptyValueCount++;

    //error value
    // @ts-expect-error: Temporary workaround
    errorCount += val.formErrorCount;
  };

  for (let field of targetTask.value.fields) {
    if (field.type !== 'paragraph')
      totalFieldCount++
  };
  const untouchedFormCount = totalFieldCount - Object.keys(formDataCollection.value).length;


  errorCountMessage = errorCount ? `you have ${errorCount} errors` : '';
  emptyValueCountMessage = emptyValueCount || untouchedFormCount ? `you have ${emptyValueCount + untouchedFormCount} unfilled fields` : '';
  warningMessage.value = `${errorCountMessage} ${errorCountMessage && emptyValueCountMessage ? ' , ' : ''} ${emptyValueCountMessage}`;
};



function onFormCallHolder({ formIndex, val, formErrorCount }: IOnFormCallHolder) {
  // @ts-expect-error: Temporary workaround
  formDataCollection.value[formIndex] = { formIndex, val, formErrorCount }
};


function onFormSubmit() {
  // collectTheErrorsToTheMessage()

  if (warningMessage.value) {
    Notify.create({
      type: 'negative',
      message: warningMessage.value,
    });

    return
  };

  // @ts-expect-error: TS is smart too mach
  taskStore.postItem(ETaskAPIs.getTask, targetTask.value.id, formDataCollection.value)
    .then(isSuccess => {
      if(isSuccess) {
        refreshFormDataThroughOut(targetTask.value, [['isDisabled', true]])
        isBtnDisabled.value = true 
        rerenderingKey.value += 1
      }
    });
}

const rerenderingKey = ref('5')
</script>


<template>
  <div>
    <div v-if="showUp" :key="rerenderingKey">
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex justify-between">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'task'" :form :index="ind"
          @formCalling="onFormCallHolder" class="mt-2" />
      </div>

      <div v-if="!isParagraphOnly" class="flex mt-4">
        <q-btn @click="onFormSubmit" :disable="isBtnDisabled" color="primary" label="submit" class="ml-auto left-0 uppercase" />
      </div>

      <div>targetTask === {{ targetTask.fields[4] }}</div>
    </div>
  </div>
</template>


<style scoped lang="scss"></style>
