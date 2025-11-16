<script lang="ts">
export interface IListAndItemProps {
  listTitle: string
  pageId: string
  pathToPage: string
  detailedItemComponentPath: string
  itemCardComponentPath: string
  inputComponentPath: string
  formMarginX: string
  validatorSetPath: string
}

interface IFormOutput_ListAndItem {
  formIndex: number
  val: string
  warning: string
};

interface ICollectionItem_ListAndItem {
  id: number
  name: string
  fields: Object[]
}

</script>


<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, Ref, ref, shallowReactive, shallowRef, watch, watchEffect } from "vue";
import {callStore} from "src/utils/callStore";
import { callImport } from "src/utils/callImport";

const { pageId, pathToPage, detailedItemComponentPath, itemCardComponentPath, inputComponentPath, formMarginX, validatorSetPath } = defineProps<IListAndItemProps>()


//0. import the components,specific Store and APIs.
const Dinamic_DetailedItem = defineAsyncComponent(() => import(`${detailedItemComponentPath}`))
const Dinamic_CollectionItemCard = defineAsyncComponent(() => import(`${itemCardComponentPath}`))
const Dinamic_Input =  defineAsyncComponent(() => import(`${inputComponentPath}`))

let STORE = shallowRef()
callImport(
  `${pathToPage}/stores/${pageId}Store`, 
  (module) => {STORE.value = module[`use${pageId}Store`]()}
)

let API = shallowRef()
callImport(
  `${pathToPage}/APIsTypes/${pageId}APIs`, 
  (module) => {API.value = module[`E${pageId}APIs`]}
)

let adaptClass = shallowRef()
callImport(
  `${pathToPage}/types/${pageId}AdaptClass`, 
  (module) => {
    if(module) 
      adaptClass.value = module[`${pageId}AdaptClass`]
    else
      adaptClass.value = null
  }
)


//1. Common data
const activeItemId = ref<ICollectionItem_ListAndItem["id"]>(-1);
const runListCascadeAppearance = ref(false);
const runDetailedItemComponentAppearance = ref(false);
const isCollectionLoaded = ref(false);
const isItemLoaded = ref(false);


//2. Collection List
/**
 * initial fetching the Collection_data
 * then a triggering to FETCH THE FIRST item and run the cascad of the card appearances.
 * @param {enum} url API endpoint
 */

watchEffect(() => {
  if(STORE.value && API.value) {
    callStore(
      STORE.value,  
      'getCollection', 
      [API.value.getCollection],
      isCollectionLoaded, 
      () => {
        activeItemId.value = STORE.value.collection[0]?.id || -1;
        setTimeout(() => (runListCascadeAppearance.value = true), 20);
      }
    )
  }
})

const collectionList = computed(() => {
  if(!filterForm.value.warning && filterForm.value.content)
    return STORE.value.collection.filter((item: ICollectionItem_ListAndItem) => item.name.toLowerCase().includes(filterForm.value.content.toLowerCase()))
  return STORE.value.collection;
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
  validator: (val: string) => {
    if (val.length < 3 && val.length > 0)
      return `minimum line length: 3 characters`;
  },
  size: {
    lg: 12,
    md: 12,
    sm: 12,
    xs: 12,
  },
  index: 0,
  icon: "search",
  formMarginX: '0rem',
  warning: ''

})


//4. item section
/**
 * point up a item
 * @param {event: Event} an event object
 */
function onItemListHolder(ev: Event) {
  const targetElement = ev?.target as HTMLElement;
  const itemId = Number(targetElement.dataset.id);

  if (!itemId || itemId === activeItemId.value)
    return;

  runDetailedItemComponentAppearance.value = false;
  activeItemId.value = itemId;
}

/**
 * fetch the item ID pointed
 */
watch(activeItemId, (newId) => {
  if(newId > 0 && STORE.value && API.value && adaptClass.value){
    callStore(
      STORE.value,  
      'getItem', 
      [API.value.getItem, newId, adaptClass.value, {pageId, formMarginX, validatorSetPath}],
      isItemLoaded, 
      () => setTimeout(() => (runDetailedItemComponentAppearance.value = true), 20)
    )
  }
});


/**
 * it get triggered by the filter_input and set the filter parameter up.
 * @param {string} the filter parameter
 */
function onFilterFormCallHolder(pl: IFormOutput_ListAndItem) {
  filterForm.value.content = pl.val;
  filterForm.value.warning = pl.warning;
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

      <Dinamic_Input
        class="mt-2" 
        :content="filterForm.content"
        :params="filterForm"
        @form-calling="onFilterFormCallHolder" 
      />

      <div v-if="isCollectionLoaded">
        <div v-if="collectionList.length" :class="{ show: runListCascadeAppearance }" @click="onItemListHolder">
          <Dinamic_CollectionItemCard v-for="(item, ind) of collectionList" 
            :key="ind + 'list'" 
            v-memo="[item.id, item.id === activeItemId]"
            :isItemActive="item.id === activeItemId" 
            class="list-item" 
            :item-data="item" 
            :data-id="item.id" 
          />
        </div>
        <div v-else class="uppercase w-full text-center text-yellow-500 mt-16">
          {{ $t(`${pageId}.filter_are_absent`) }} == {{ isCollectionLoaded }}
        </div>
      </div>
      <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
    </section>

    <section class="box-border max-md:border-t max-md:border-[#93989a] max-md:mt-6 max-md:mx-2 flex-1 p-2 relative flex">
      <div v-if="isItemLoaded && isCollectionLoaded" 
          :class="{ show: runDetailedItemComponentAppearance }"
      >
        <Dinamic_DetailedItem           
          :activeItemId 
          :pageId 
          :pathToPage 
          class="item-section"
        >
          <template v-slot="toDinamicInput">         
            <Dinamic_Input 
              v-for="(form, index) of toDinamicInput.fields"
              :key="index + (form.id || '-5-') + toDinamicInput.targetItemId"
              :content="form.content"
              :disableStatuses="toDinamicInput.disableStatuses"
              :errorAndUnfieldedFormIndexes="toDinamicInput.errorAndUnfieldedFormIndexes"
              :params="form" 
              class="mt-4"
            />
          </template> 
        </Dinamic_DetailedItem>
      </div>
      <q-spinner-ios v-else color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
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
