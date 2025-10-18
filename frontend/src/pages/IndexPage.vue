<script setup lang="ts">
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import { ETaskAPIs } from "../types/TaskAPIs"; //An Enum need to be imported as a variable.
import { storeToRefs } from "pinia";
import { useTaskStore } from "src/stores/taskStore";
import { ref, watch } from "vue";
import ListItem from "../components/ListItem.vue";
import { useQuasar } from "quasar";

const $q = useQuasar();
const taskStore = useTaskStore();
const activeTaskId = ref<ITaskCollectionItem["id"]>(-1);

/**
 * initial fetching the Collection_data
 * then a fetching the first Task_data
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection).then((isSuccess) => {
  if (isSuccess)
    activeTaskId.value = taskStore.collection[0]?.id || -1;
});


/**
 * fetch the Task pointed
 */
watch(activeTaskId, async (newVal) => {
  await taskStore.getItem(ETaskAPIs.getTask, newVal)
},
{
  immediate: true
});


/**
 * point up a Task to fetch and show up
 * @param {event: Event} an event object
 */
function onTaskListHolder({ target }: any) {
  activeTaskId.value = +target.dataset?.id || -1;

  console.log('activeTaskId.value ======', activeTaskId.value)
}




</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="border-r border-[#93989a] w-full md:w-[28%] p-2">
      <header>{{ $t("task_list") }}</header>

      <input type="text" class="border border-gray-400 p-1 mb-2 focus:outline-none w-full" />

      <div @click="onTaskListHolder" v-if="taskStore.collection.length">
        <ListItem v-for="(task, ind) of taskStore.collection" :key="ind" :isItemActive="task.id === activeTaskId" v-memo="[task.id, task.id === activeTaskId]"  class="mt-2" :item-data="task" />
      </div>
      <!-- <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" /> -->
    </section>

    <section class="grow">
      <div>activeTaskId = {{ activeTaskId }}</div>
      <div>items == {{ taskStore.items }}</div>
    </section>
  </q-page>
</template>

<style lang="scss"></style>
