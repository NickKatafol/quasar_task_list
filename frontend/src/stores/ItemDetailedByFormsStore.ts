import { defineStore, acceptHMRUpdate } from 'pinia';
import type { ICollectionItem, IItem } from 'src/types/ItemTypes';
import { ref } from 'vue';

const useItemDetailedByFormsStore = defineStore('taskStore', () => {
  const disableStatuses = ref(new Map<IItem['id'], boolean>);

  function SET_DISABLE_STATUS({itemId, isDisable}: {itemId: IItem['id'], isDisable: boolean}) {
    disableStatuses.value.set(itemId, isDisable);
  };
  function GET_DISABLE_STATUS(itemId: IItem['id']) {
    return disableStatuses.value.get(itemId);
  };

  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useItemDetailedByFormsStore, import.meta.hot));
};

export {useItemDetailedByFormsStore}
