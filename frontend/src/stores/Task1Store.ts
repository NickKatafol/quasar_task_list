import { defineStore, acceptHMRUpdate } from 'pinia';
import type { IItem } from 'src/types/ItemTypes';
import { ref } from 'vue';



/**
 * This Store is for detailedItemComponent
 * but got name after Page Id
 * becouse we can hold several pages used the same detailedItemComponent.
 * The data of there Stores should be separated.
 */


const useTask1Store = defineStore('taskStore', () => {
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
  import.meta.hot.accept(acceptHMRUpdate(useTask1Store, import.meta.hot));
};

export {useTask1Store}
