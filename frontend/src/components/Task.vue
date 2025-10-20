<script setup lang="ts">
import { useTaskStore } from 'src/stores/taskStore';
import type { IInputFormProps, IInputFormInject } from 'src/types/InputFormTypes';
import { ITaskItem, UFieldType } from 'src/types/TaskTypes';
import { computed, provide, ref } from 'vue';
import AI_InputForm from "./AI_InputForm.vue";

const { targetTask } = defineProps<{
  targetTask: ITaskItem
}>()

const taskFormInjectionKeyName = "TASK"

provide(taskFormInjectionKeyName, targetTask.fields);


/**
 * is the Btn appeared
 */
const isParagraphOnly = computed(() => {
  const formNames = new Set()
  for (let item of targetTask.fields) {
    formNames.add(item.type)
  }
  return formNames.has('paragraph') && formNames.size === 1
})


function onFormCollHolder({formId, val}: any) {
  console.log('onFormCollHolder ========', formId, '======', val)
}


</script>


<template>
  <div>
    <div v-if="targetTask" >
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'task'" :index="ind"
          :injectionKeyName="taskFormInjectionKeyName" class="mt-2" @formColling="onFormCollHolder"/>
      </div>

      <div v-if="!isParagraphOnly" class="flex">
        <q-btn @click="" color="primary" label="submit" class="ml-auto left-0 uppercase" />
      </div>
    </div>
  </div>
</template>


<style scoped lang="scss"></style>
