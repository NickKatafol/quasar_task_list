<script lang="ts">
export interface IListAndItemProps {
  listTitle: string
  pageId: string
  pathToPage: string
  detailedItemComponentName: string
  itemCardComponentName: string
}

interface IFormOutput_ListAndItem {
  val: any
};

interface ICollectionItem_ListAndItem {
  id: number
  name: string
  fields: Object[]
}

</script>


<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, watch } from "vue";
import AI_InputForm from "./AI_InputForm.vue";
// import debounce from "src/utils/debounce";

const { pageId, pathToPage, detailedItemComponentName, itemCardComponentName } = defineProps<IListAndItemProps>()

//0. import the detailedItemComponent and its specific Store and APIs.

//We can implement ListWithItemDetailsPage.vue with ANY kind of DetailedItem Components, dynamicly.
//The point is the any of DetailedItemComponent should have the same props type.
//Dependency Inversion at SOLID principles.

const DetailedItem = await defineAsyncComponent(() => import(`./${detailedItemComponentName}.vue`))
const ItemCard = await defineAsyncComponent(() => import(`./${itemCardComponentName}.vue`))

let useStore: any = null
await import(`${pathToPage}/stores/${pageId}Store`)
  .then(st => useStore = st[`use${pageId}Store`])
const STORE = useStore();

let API: any = null
await import(`${pathToPage}/APIsTypes/${pageId}APIs`)
  .then(api => API = api[`E${pageId}APIs`])


//1. Common data
const activeItemId = ref<ICollectionItem_ListAndItem["id"]>(-1);
const runListCascadeAppearance = ref(false);
const runDetailedItemComponentAppearance = ref(false);
const isItemLoaded = ref(true);


//2. Collection List
/**
 * initial fetching the Collection_data
 * then a triggering to FETCH THE FIRST item and run the cascad of the card appearances.
 * @param {enum} url API endpoint
 */
await STORE.getCollection(API.getCollection)
  .then((isSuccess: boolean) => {
    if (isSuccess) {
      activeItemId.value = STORE.collection[0]?.id || -1;
      setTimeout(() => (runListCascadeAppearance.value = true), 300);
    }
  })

const collectionList = computed(() => {
  if (filterForm.value?.content && filterForm.value?.validation?.min)
    if (filterForm.value.content?.length >= filterForm.value.validation.min)
      return STORE.collection.filter((item: ICollectionItem_ListAndItem) => {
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
  if (filterForm.value?.formId) 
    document.getElementById(filterForm.value.formId + filterForm.value.index)?.focus();
});

const filterForm = ref({
  content: "",
  formId: "filterForm",
  type: "inputText",
  validation: {
    min: 3,
    max: 300,
  },
  size: {
    lg: 12,
    md: 12,
    sm: 12,
    xs: 12,
  },
  index: 0,
  icon: "search",
  outMarginX: '0rem',
})


//4. item section
/**
 * point up a item
 * @param {event: Event} an event object
 */
async function onItemListHolder(ev: Event) {
  const targetElement = ev?.target as HTMLElement;
  const itemId = Number(targetElement.dataset.id);

  console.log('itemId ===', itemId)
  if (!itemId || itemId === activeItemId.value)
    return;

  activeItemId.value = itemId;
  runDetailedItemComponentAppearance.value = false;
}

/**
 * fetch the item ID pointed
 */
watch(activeItemId, async (newId) => {
  isItemLoaded.value = false;

  await STORE.getItem(API.getItem, newId)
    .then((item: ICollectionItem_ListAndItem) => {
      //Push the header as a additional field on the top of the fields.
      if (item && item.fields)
        STORE.retriveItem(item.id).fields.unshift({
          id: '1-0',
          type: 'paragraph',
          content: item.name,
          size: {
            lg: 12,
            md: 12,
            sm: 12,
            xs: 12,
          },
          isTitle: true
        })

      isItemLoaded.value = true
      setTimeout(() => (runDetailedItemComponentAppearance.value = true), 20);
    })
}, {
  immediate: true,
});


/**
 * it get triggered by the filter_input and set the filter parameter up.
 * @param {string} the filter parameter
 */
function onFilterFormCallHolder(pl: IFormOutput_ListAndItem) {
  filterForm.value.content = pl.val;
};
</script>

<template>
  <q-page class="flex md:flex-row flex-col">

    <!-- The left section don't go with its own separate component
    because the left and right sections are not siblings with equal rights.
    The left section is a leader, the right section is followed. -->

    <section class="md:border-r md:border-[#93989a] w-full md:w-[calc(100%/7*2)] p-2">
      <header class="mb-4 font-bold text-2xl">
        {{ $t(`${pageId}.${listTitle}`) }}
      </header>

      <AI_InputForm 
        class="mt-2" 
        :content="filterForm.content"
        :size="filterForm.size"
        :outMarginX="filterForm.outMarginX"
        :params="{...filterForm, index: filterForm.index}"
        @form-calling="onFilterFormCallHolder" 
      />

      <div v-if="collectionList.length" :class="{ show: runListCascadeAppearance }" @click="onItemListHolder">
        <ItemCard v-for="(item, ind) of collectionList" 
          :key="ind + 'list'" 
          v-memo="[item.id, item.id === activeItemId]"
          :isItemActive="item.id === activeItemId" 
          class="list-item" 
          :item-data="item" 
          :data-id="item.id" 
        />
      </div>

      <div v-else class="uppercase w-full text-center text-yellow-500 mt-16">
        {{ $t(`${pageId}.filter_are_absent`) }}
      </div>
    </section>

    <section :class="{ show: runDetailedItemComponentAppearance }"
      class="box-border max-md:border-t max-md:border-[#93989a] max-md:mt-6 max-md:mx-2 flex-1 p-2 relative flex">
      <DetailedItem :activeItemId :pageId :pathToPage class="item-section" />
      <q-spinner-ios v-if="!isItemLoaded" color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
    </section>
  </q-page>
</template>


<style lang="scss" scoped>
//Cascading appearance of the List cards.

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
  transition: all 0.7s ease;
  transition-delay: 20ms;
}

.item-section {
  opacity: 0;
}
</style>
