<script setup lang="ts">
import { useTaskStore } from 'src/stores/taskStore';
import type { IInputFormProps, IInputFormInject } from 'src/types/InputFormTypes';
import { ITaskItem, UFieldType } from 'src/types/TaskTypes';
import { computed, provide, ref } from 'vue';
import AI_InputForm from "./AI_InputForm.vue";

const { activeTaskId } = defineProps<{
  activeTaskId: number
}>()

const taskStore = useTaskStore();
const taskFormInjectionKeyName = "TASK"
const targetTask = ref<ITaskItem>()

targetTask.value = taskStore.items.find((item: ITaskItem) => item.id === activeTaskId)



provide(taskFormInjectionKeyName, targetTask.value?.fields);




</script>


<template>
  <div>
    <div v-if="targetTask">
      <header class="font-bold text-2xl mb-4">{{ targetTask.name }}</header>

      <div class="flex">
        <AI_InputForm v-for="(form, ind) of targetTask.fields" :key="ind + 'task'" :index="ind"
          :injectionKeyName="taskFormInjectionKeyName" class="mt-2" />
      </div>

      <div class="flex">
        <q-btn color="primary" label="submit" class="ml-auto left-0 uppercase" />

      </div>
    </div>
  </div>
</template>


<style scoped lang="scss"></style>
