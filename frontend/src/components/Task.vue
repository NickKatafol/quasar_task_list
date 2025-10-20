<script setup lang="ts">
import type { IOnFormCollHolder } from 'src/types/InputFormTypes';
import { ITaskItem } from 'src/types/TaskTypes';
import { computed } from 'vue';
import AI_InputForm from "./AI_InputForm.vue";

const { targetTask } = defineProps<{
  targetTask: ITaskItem
}>();

/**
 * is the Btn appeared
 */
const isParagraphOnly = computed<boolean>(() => {
  const formNames = new Set();
  for (let item of targetTask.fields) {
    formNames.add(item.type);
  };
  return formNames.has('paragraph') && formNames.size === 1;
})


function onFormCallHolder({index, val}: IOnFormCollHolder) {
  console.log('onFormCollHolder ===', index, '=/=', val);
}


</script>


<template>
  <div>
    <div v-if="targetTask" >
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex justify-between">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'task'" :form :index="ind"
           @formCalling="onFormCallHolder" class="mt-2"/>
      </div>

      <div v-if="!isParagraphOnly" class="flex">
        <q-btn @click="" color="primary" label="submit" class="ml-auto left-0 uppercase" />
      </div>
    </div>
  </div>
</template>


<style scoped lang="scss"></style>
