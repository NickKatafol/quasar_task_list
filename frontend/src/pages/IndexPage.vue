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

/**
 * initial fetching the Collection_data
 * then a fetching the first Task_data
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection).then((isSuccess) => {
  if (isSuccess){
    activeTaskId.value = taskStore.collection[0]?.id || -1;
  }
});

/**
 * fetch the Task pointed
 */
watch(activeTaskId, async (newVal) => await taskStore.getItem(ETaskAPIs.getTask, newVal), {immediate: true});


/**
 * point up a Task to fetch and show up
 * @param {event: Event} an event object
 */
function onTaskListHolder({ target }: any) {
  activeTaskId.value = +target.dataset?.id || -1;
};


const runCascadeAppearance = ref(false)
onMounted(() => {
  setTimeout(() => runCascadeAppearance.value = true, 4000)
})




</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="border-r border-[#93989a] w-full md:w-[28%] p-2">
      <header>{{ $t("task_list") }}</header>

      <input type="text" class="border border-gray-400 p-1 mb-2 focus:outline-none w-full" />

      <div>taskStore === {{ taskStore.items.length }}</div>
      <InputForm />

      <div @click="onTaskListHolder" v-if="taskStore.collection.length">
        <ListItem v-for="(task, ind) of taskStore.collection" :key="ind" :isItemActive="task.id === activeTaskId"
          v-memo="[task.id, task.id === activeTaskId]" class="mt-2" :item-data="task" />
      </div>
      <!-- <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" /> -->
    </section>



    <section>
      <div class="wrapppper" :class="{ 'show': runCascadeAppearance }">
        <div class="cleaners">
          <div v-for="index in 7" :key="index" class="cleaner">
            go! - {{ index }}
          </div>
        </div>
      </div>
    </section>

  </q-page>
</template>


<style lang="scss" scoped>
//Cascading appearance of task cards.

@mixin tr-reset() {
  opacity: 1;
  transform: translate(0, 0);
}

@function trns($how, $properties...) {
  $result: '';

  @each $property in $properties {
    //$properties - это ['opacity', 'transform'].
    $result: $result + $property + ' ' + $how + ', ';
  }

  @return #{$result};
}

//эта функция выдаст:
//"opacity linear .5s, transform  linear .5s, "

$base-delay: 0.2s;
$OutCubic: cubic-bezier(0.215, 0.61, 0.355, 1);
$appear: $OutCubic 0.5s;

.show {
  .cleaners {
    @for $i from 1 through 50 {
      .cleaner:nth-child(#{$i}) {
        @include tr-reset();
        transition: trns($appear, opacity, transform);
        transition-delay: ($base-delay + $i * $base-delay);
      }
    }
  }
}

.wrapppper {
  max-height: 400px;

  .cleaners {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-column-gap: 22px;

    .cleaner {
      min-width: 70px;
      height: 70px;
      background: red;
      box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.16);
      border-radius: 8px;
      position: relative;
      opacity: 0.2;
      transform: translateY(-30px);
    }
  }
}
</style>
