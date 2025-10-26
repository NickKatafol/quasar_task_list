<script setup lang="ts">
import type { ICollectionItem } from "../types/ItemTypes";
import { computed, onMounted, ref, watch } from "vue";
import ListItem from "../components/ListItem.vue";
import AI_InputForm from "../components/AI_InputForm.vue";
// import debounce from "src/utils/debounce";
import type { IFormSet, IOnFormCallHolder } from "src/types/InputFormTypes";
import FormsComponent from "../components/FormsComponent.vue";

const {componentProfileType, pageTitle} = defineProps<{
  componentProfileType: string
  pageTitle: string
}>()

//0. import the specific Store and APIs.
let useStore: any = null
await import(`../stores/${componentProfileType.toLowerCase()}Store`)
  .then(st => useStore = st[`use${componentProfileType}Store`])
const STORE = useStore();

let API: any = null
await import(`../types/APIsTypes/${componentProfileType}APIs`)
  .then(api => API = api[`E${componentProfileType}APIs`])


//1. Common data
const activeItemId = ref<ICollectionItem["id"]>(-1);
const runCascadeAppearance = ref(false);
const runListAppearance = ref(false);
const LOADING = computed(() => STORE.loading);


//2. Collection List
/**
 * initial fetching the Collection_data
 * then a triggering to FETCH THE FIRST item and run the cascad of the card appearances.
 * @param {enum} url API endpoint
 */
await STORE.getCollection(API.getCollection).then((isSuccess: boolean) => {
  if (isSuccess) {
    activeItemId.value = STORE.collection[0]?.id || -1;
    setTimeout(() => (runCascadeAppearance.value = true), 300);
  }
});

const collectionList = computed(() => {
  if (filterForm.value?.content && filterForm.value?.validation?.min)
    if (filterForm.value.content?.length >= filterForm.value.validation.min)
      return STORE.collection.filter((item: ICollectionItem) => {
        if (filterForm.value?.content)
          return item.name.toLowerCase().includes(filterForm.value.content.toLowerCase());
        return true;
      });
  return STORE.collection;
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

//4. item section
/**
 * point up a item
 * @param {event: Event} an event object
 */
function onItemListHolder(ev: Event) {
  const targetElement = ev?.target as HTMLElement;
  activeItemId.value = Number(targetElement.dataset.id);
  runListAppearance.value = false;
}

/**
 * fetch the item ID pointed
 */
watch(activeItemId, async (newId) => {
  await STORE.getItem(API.getItem, newId)
    .then(() => {
      setTimeout(() => (runListAppearance.value = true), 500);
    })
}, {
  immediate: true,
});

/**
 * it get triggered by the filter_input and set the filter parameter up.
 * @param {string} the filter parameter
 */
function onFilterFormCallHolder({ val }: IOnFormCallHolder) {
  if (typeof val === "string") filterForm.value.content = val;
};
</script>

<template>
  <q-page class="flex md:flex-row flex-col">
    <section class="md:border-r md:border-[#93989a] w-full md:w-[calc(100%/7*2)] p-2">
      <header class="mb-4 font-bold text-2xl">
        {{ $t("titles['pageTitle']") }}
      </header>

      <AI_InputForm class="mt-2" :index="0" :form="filterForm" @form-calling="onFilterFormCallHolder" />

      <div v-if="collectionList.length" :class="{ show: runCascadeAppearance }" @click="onItemListHolder">
        <ListItem 
          v-for="(item, ind) of collectionList" :key="ind + 'list'" v-memo="[item.id, item.id === activeItemId]"
          :isItemActive="item.id === activeItemId" class="list-item" :item-data="item"  :data-id="item.id"/>
      </div>

      <div v-else class="uppercase w-full text-center text-yellow-500 mt-16">
        the items matched the filter are absent
      </div>
    </section>

    <section v-if="!LOADING" :class="{ show: runListAppearance }" 
      class="box-border max-md:border-t max-md:border-[#93989a] max-md:mt-6 max-md:mx-2 flex-1 p-2 relative">
        <FormsComponent :activeItemId :componentProfileType class="item-section" />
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
.show .item-section {
  opacity: 1;
  transition: all 0.5s ease;
  transition-delay: 20ms;
}
.item-section {
  opacity: 0;
}

</style>
