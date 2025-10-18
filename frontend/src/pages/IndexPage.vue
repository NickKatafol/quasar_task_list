<script setup lang="ts">
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import { ETaskAPIs } from "../types/TaskAPIs";
import { storeToRefs } from "pinia";
import { useTaskStore } from "src/stores/taskStore";
import { ref } from "vue";
import ListItem from '../components/ListItem.vue'
import { useQuasar } from 'quasar'

const $q = useQuasar();
const taskStore = useTaskStore();


/**
 * fetching the Collection_data
 * then a fetching the first Task_data
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection)
  .then(isSuccess => {
    if (isSuccess)
      console.log('getCollection ==============', isSuccess)
    else
      $q.notify({
        type: 'negative',
        message: 'The server is temporarily unavailable'
      });
  })





</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <div class="border-r border-[#93989a] w-full md:w-[28%]">
      <header>{{ $t("task_list") }}</header>

      <input type="text" class="border border-gray-400 p-1 focus:outline-none w-full" />

      <section class="">
        <div v-if="taskStore.collection.length">
          <ListItem v-for="(task, ind) of taskStore.collection" :key="ind" class="" :item-data="task" />
        </div>
        <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
      </section>
    </div>

    <div class="grow">dddd</div>
  </q-page>
</template>

<style lang="scss">
.my {
  &_2 {
    color: $red;
    font-size: rem(20);
  }
}
</style>
