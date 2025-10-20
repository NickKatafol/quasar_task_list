<script setup lang="ts">
import type { IOnFormCallHolder } from 'src/types/InputFormTypes';
import { ITaskItem } from 'src/types/TaskTypes';
import { computed, ref } from 'vue';
import AI_InputForm from "./AI_InputForm.vue";
import { useTaskStore } from 'src/stores/taskStore';
import { ETaskAPIs } from 'src/types/TaskAPIs';
import { Notify } from 'quasar';

const { targetTask: targetTask_ } = defineProps<{
  targetTask: ITaskItem
}>();

const targetTask = ref<ITaskItem>(JSON.parse(JSON.stringify(targetTask_)));

const taskStore = useTaskStore();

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


const formDataCollection = ref({});  // The Map will be better. For next improvement.
const warningMessage = ref('');

/**
 * collect the form errors to a message
 */
function collectTheErrors() {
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
  collectTheErrors()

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
        refreshFormDataThroughOut(targetTask.value, 'isDisabled', true)
      }
    });
}

const isBtnDisabled = ref(false)

/**
 * all the fields correction
 * @param {Pick<ITaskItem, 'fields'>} the fields key of the task
 * @param {String} key of the field
 * @param {any} new value of the key
 */
function refreshFormDataThroughOut ({fields}: Pick<ITaskItem, 'fields'>, key: string, newVal: any) {
  for(let form of fields) {
    form[key] = newVal
    isBtnDisabled.value = true        
  }

    //with nexTick() reloud
}


</script>


<template>
  <div>
    <div v-if="targetTask">
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex justify-between">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'task'" :form :index="ind"
          @formCalling="onFormCallHolder" class="mt-2" />
      </div>

      <div v-if="!isParagraphOnly" class="flex mt-4">
        <q-btn @click="onFormSubmit" :disable="isBtnDisabled" color="primary" label="submit" class="ml-auto left-0 uppercase" />
      </div>
    </div>
  </div>
</template>


<style scoped lang="scss"></style>
