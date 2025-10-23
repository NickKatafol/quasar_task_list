<script setup lang="ts">
import type { ITaskCollectionItem } from "../types/TaskTypes";
//'ETaskAPIs' cannot be used as a value because it was imported using 'import type'.
import { ETaskAPIs } from "../types/TaskAPIs";
import { useTaskStore } from "src/stores/taskStore";
import { computed, onMounted, ref, watch } from "vue";
import ListItem from "../components/ListItem.vue";
import AI_InputForm from "../components/AI_InputForm.vue";
// import debounce from "src/utils/debounce";
import type { IFormSet, IOnFormCallHolder } from "src/types/InputFormTypes";
import TaskToDo from "../components/TaskToDo.vue";

//1. Common data
const taskStore = useTaskStore();
const activeTaskId = ref<ITaskCollectionItem["id"]>(-1);
const runCascadeAppearance = ref(false);
const runTaskAppearance = ref(false);
const LOADING = computed(() => taskStore.loading);

//2. Collection List
/**
 * initial fetching the Collection_data
 * then a triggering to FETCH THE FIRST TASK and run the cascad of the card appearances.
 * @param {enum} url API endpoint
 */
await taskStore.getCollection(ETaskAPIs.getTaskCollection).then((isSuccess) => {
  if (isSuccess) {
    activeTaskId.value = taskStore.collection[0]?.id || -1;
    setTimeout(() => (runCascadeAppearance.value = true), 300);
  }
});

/**
 * delivering the Collection List to show up,
 * upon a production needs when the filtering goes on a backend
 * here have added the minimum length validation and debouncing
 */
// function filterUp() {
//   console.log("filter =====");
//   if (filterForm.value.content?.length >= filterForm.value.validation.min)
//     return taskStore.collection.filter((item) =>
//       item.name.toLowerCase().includes(filterForm.value.content.toLowerCase())
//     );
//   return taskStore.collection;
// }
// const debouncedFunction = debounce(filterUp, 50);

const collectionList = computed(() => {
  if (filterForm.value?.content && filterForm.value?.validation?.min)
    if (filterForm.value.content?.length >= filterForm.value.validation.min)
      return taskStore.collection.filter((item) => {
        if (filterForm.value?.content)
          return item.name.toLowerCase().includes(filterForm.value.content.toLowerCase());
        return true;
      });
  return taskStore.collection;
});

//3. Filter FORM
/**
 * set the search_input Autofocused
 */
onMounted(() => {
  if (filterForm.value?.id) document.getElementById(filterForm.value.id + "0")?.focus();
});

const filterForm = ref<IFormSet>({
  content: "",
  id: "filterForm",
  type: "inputText",
  validation: {
    min: 3,
    max: 300,
  },
  size: {
    lg: 4,
    md: 4,
    sm: 4,
    xs: 4,
  },
  icon: "search",
  notMargin: true,
});

//4. Task section
/**
 * point up a task
 * @param {event: Event} an event object
 */
function onTaskListHolder(ev: Event) {
  const targetElement = ev?.target as HTMLElement;
  activeTaskId.value = Number(targetElement.dataset.id);
  runTaskAppearance.value = false;
}

/**
 * fetch the task ID pointed
 */
watch(activeTaskId, async (newId) => {
  await taskStore.getItem(ETaskAPIs.getTask, newId)
    .then((isSuccess) => {
      setTimeout(() => (runTaskAppearance.value = true), 500);
    })
}, {
  immediate: true,
});

/**
 * get triggered by filter_input and set the filter parameter up.
 * @param {string} the filter parameter
 */
function onFilterFormCallHolder({ val }: IOnFormCallHolder) {
  if (typeof val === "string") filterForm.value.content = val;
}
</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="md:border-r md:border-[#93989a] w-full md:w-[calc(100%/7*2)] p-2">
      <header class="mb-4 font-bold text-2xl">
        {{ $t("task_list") }}
      </header>

      <AI_InputForm class="mt-2" :index="0" :form="filterForm" @form-calling="onFilterFormCallHolder" />

      <div v-if="collectionList.length" :class="{ show: runCascadeAppearance }" @click="onTaskListHolder">
        <ListItem v-for="(task, ind) of collectionList" :key="ind + 'list'" v-memo="[task.id, task.id === activeTaskId]"
          :isItemActive="task.id === activeTaskId" class="list-item" :item-data="task" />
      </div>
      <div v-else class="uppercase w-full text-center text-yellow-500 mt-16">
        the tasks matched the filter are absent
      </div>
    </section>

    <section v-if="!LOADING" :class="{ show: runTaskAppearance }" 
      class="box-border max-md:border-t max-md:border-[#93989a] max-md:mt-6 max-md:mx-2 flex-1 p-2 relative">
        <TaskToDo :activeTaskId class="task-sector" />
    </section>
    <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
  </q-page>
</template>

<style lang="scss" scoped>
//Cascading appearance of the task cards.

@mixin tr-reset() {
  opacity: 1;
  transform: translate(0, 0);
}

@function trns($how, $properties...) {
  $result: "";

  @each $property in $properties {
    $result: $result + $property + " " + $how + ", ";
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
.show .task-sector {
  opacity: 1;
  transition: all 0.5s ease;
  transition-delay: 20ms;
}
.task-sector {
  opacity: 0;
}

</style>
