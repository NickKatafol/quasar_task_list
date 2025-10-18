<script setup lang="ts">
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import { ETaskAPIs } from "../types/TaskAPIs"; //An Enum need to be imported as a variable.
import { storeToRefs } from "pinia";
import { useTaskStore } from "src/stores/taskStore";
import { onMounted, ref, watch } from "vue";
import ListItem from "../components/ListItem.vue";
import InputForm from "../components/InputForm.vue";
import { useQuasar } from "quasar";

const $q = useQuasar();
const taskStore = useTaskStore();
const activeTaskId = ref<ITaskCollectionItem["id"]>(-1);
const runCascadeAppearance = ref(false)

/**
 * initial fetching the Collection_data
 * then a fetching the first Task_data
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection).then((isSuccess) => {
  if (isSuccess) {
    activeTaskId.value = taskStore.collection[0]?.id || -1;
    setTimeout(() => runCascadeAppearance.value = true, 300);
  }
});

/**
 * fetch the Task pointed
 */
watch(activeTaskId, async (newVal) => await taskStore.getItem(ETaskAPIs.getTask, newVal), { immediate: true });


/**
 * point up a Task to fetch and show it up
 * @param {event: Event} an event object
 */
function onTaskListHolder({ target }: any) {
  activeTaskId.value = +target.dataset?.id || -1;
};


/**
 * get an autofocus into the search input
 */
onMounted(() => document.getElementById('search_input')?.focus())



</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="border-r border-[#93989a] w-full md:w-[28%] p-2">
      <header>{{ $t("task_list") }}</header>

      <!-- <input type="text" class="border border-gray-400 p-1 mb-2 focus:outline-none w-full" /> -->

      <InputForm class="mt-2" :id="'search_input'"/>




      <div @click="onTaskListHolder" v-if="taskStore.collection.length" :class="{ 'show': runCascadeAppearance }">
        <ListItem v-for="(task, ind) of taskStore.collection" :key="ind" :isItemActive="task.id === activeTaskId"
          v-memo="[task.id, task.id === activeTaskId]" class="list-item" :item-data="task" />
      </div>
    </section>
  </q-page>
</template>


<style lang="scss" scoped>
//Cascading appearance of the task cards.

@mixin tr-reset() {
  opacity: 1;
  transform: translate(0, 0);
}

@function trns($how, $properties...) {
  $result: '';

  @each $property in $properties {
    $result: $result + $property + ' ' + $how + ', ';
  }

  @return #{$result};
}

$base-delay: 0.2s;
$OutCubic: cubic-bezier(0.215, 0.61, 0.355, 1);
$appear: $OutCubic 0.5s;

.show {
  @for $i from 1 through 50 {
    .list-item:nth-child(#{$i}) {
      @include tr-reset();
      transition: trns($appear, opacity, transform);
      transition-delay: ($base-delay + $i * $base-delay);
    }
  }
}

.list-item {
  opacity: 0;
  transform: translateY(-30px);
  margin-top: 0.5rem;
}
</style>
