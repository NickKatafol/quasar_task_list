<script setup lang="ts">
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import { ETaskAPIs } from "../types/TaskAPIs"; //An Enum need to be imported as a variable.
import { useTaskStore } from "src/stores/taskStore";
import { computed, onMounted, ref, watch } from "vue";
import ListItem from "../components/ListItem.vue";
import AI_InputForm from "../components/AI_InputForm.vue";
// import debounce from "src/utils/debounce";
import { IFormSet, IOnFormCallHolder } from "src/types/InputFormTypes";
import Task from "../components/Task.vue";

//1. Common data
const taskStore = useTaskStore();
const activeTaskId = ref<ITaskCollectionItem["id"]>(-1);
const runCascadeAppearance = ref(false);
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
  if (
    filterForm.value &&
    filterForm.value &&
    filterForm.value.content &&
    filterForm.value.validation &&
    filterForm.value.validation.min
  )
    if (filterForm.value.content?.length >= filterForm.value.validation.min)
      return taskStore.collection.filter((item) => {
        if (filterForm.value && filterForm.value && filterForm.value.content)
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
  if (filterForm.value && filterForm.value)
    document.getElementById(filterForm.value.id + "0")?.focus();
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
});

//4. Task section
const isLoaded = ref(false);
// const targetTask = ref<ITaskItem>({
//   id: 1,
//   name: "Onboarding Introduction",
//   subHeading: "A brief introduction to the tasks required.",
//   requiresSubmit: false,
//   status: "completed",
//   fields: [
//     {
//       content: "",
//       id: "filterForms",
//       type: "inputText",
//       validation: {
//         min: 3,
//         max: 300,
//       },
//       size: {
//         lg: 9,
//         md: 9,
//         sm: 9,
//         xs: 9,
//       },
//       isDisabled: false
//     },
//   ],
// });

/**
 * point up a task
 * @param {event: Event} an event object
 */
function onTaskListHolder(ev: Event) {
  const targetElement = event?.target as HTMLElement;
  activeTaskId.value = Number(targetElement.dataset.id);
}

/**
 * fetch the task ID pointed
 */
watch(
  activeTaskId,
  async (newId) => {
    isLoaded.value = false;
    // @ts-expect-error: a TS bug
    await taskStore.getItem(ETaskAPIs.getTask, newId).then((item) => {
      if(typeof item != 'boolean') {
        // targetTask.value = item;
        isLoaded.value = true;
      }
    });
  },
  { immediate: true }
);


/**
 * get triggered by filter_input and set the filter parameter up.
 * @param {string} the filter parameter
 */
function onFilterFormCallHolder({ val }: IOnFormCallHolder) {
  filterForm.value.content = val;
}
</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="md:border-r md:border-[#93989a] w-full md:w-[calc(100%/7*2)] p-2">
      <header class="font-bold text-2xl mb-4">{{ $t("task_list") }}</header>

<div>LOADING = {{ LOADING }}</div>

      <AI_InputForm
        class="mt-2"
        :index="0"
        :form="filterForm"
        @form-calling="onFilterFormCallHolder"
      />

      <div
        :class="{ show: runCascadeAppearance }"
        v-if="collectionList.length"
        @click="onTaskListHolder"
      >
        <ListItem
          v-for="(task, ind) of collectionList"
          :key="ind"
          :isItemActive="task.id === activeTaskId"
          v-memo="[task.id, task.id === activeTaskId]"
          class="list-item"
          :item-data="task"
        />
      </div>
      <div v-else class="uppercase w-full text-center text-yellow-500 mt-10">
        the tasks matched the filter are absent
      </div>
    </section>

    <section v-if="isLoaded && !LOADING"
      class="box-border max-md:border-t max-md:border-[#93989a] max-md:mt-6 max-md:mx-2 flex-1 p-2"
    >
      <Task :activeTaskId/>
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

// .dd {
//   position: relative;
//   opacity: 1;
// }

// .task-enter-active, .task-leave-active {
//   transition: all 0.1s ealse;
// }

// .task-enter-from, .task-leave-to {
//   opacity: 0;
//   left: -40px;
// }
</style>
