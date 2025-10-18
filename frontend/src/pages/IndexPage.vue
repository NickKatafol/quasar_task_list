<script setup lang="ts">
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import { ETaskAPIs } from "../types/TaskAPIs";  //An Enum need to be imported as a variable.
import { storeToRefs } from "pinia";
import { useTaskStore } from "src/stores/taskStore";
import { ref } from "vue";
import ListItem from '../components/ListItem.vue'
import { useQuasar } from 'quasar'

const $q = useQuasar();
const taskStore = useTaskStore();

/**
 * initial fetching the Collection_data
 * then a fetching the first Task_data
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection)
  .then(async isSuccess => {
    if (isSuccess)
      await taskStore.getItem(ETaskAPIs.getTask)
        .then(() => {
          console.log('getCollection ==============', isSuccess)
        })


    else
      $q.notify({
        type: 'negative',
        message: 'The server is temporarily unavailable'
      });
  })






const activeTaskId = ref<ITaskCollectionItem['id']>(-1)

/**
 * pick up the Task to show
 * @param {event: Event} an event object
 */
function onTaskListHolder({ target }: any) {

}




</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="border-r border-[#93989a] w-full md:w-[28%] p-2">
      <header>{{ $t("task_list") }}</header>

      <input type="text" class="border border-gray-400 p-1 mb-2 focus:outline-none w-full" />

      <div @click="onTaskListHolder" v-if="taskStore.collection.length">
        <ListItem v-for="(task, ind) of taskStore.collection" 
        :key="ind" class="mt-2" 
        :item-data="task"
          :data-id="task.id" 
          />
      </div>
      <!-- <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" /> -->
    </section>

    <section class="grow">dddd</section>
  </q-page>
</template>


<style lang="scss">

</style>
