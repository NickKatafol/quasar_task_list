import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

import type { IBaseStoreItem } from 'src/stores/baseStorePlugin.pinia';
import type { IItem } from '../types/ItemTypes';

export interface IFormOutput_Task1Store {
  formIndex: number
  val: any
  warning: string
}

const useTask1Store = defineStore('taskStore', () => {
  const disableStatuses = ref(new Map<IItem['id'], boolean>);

  function SET_DISABLE_STATUS({ itemId, isDisable }: { itemId: IItem['id'], isDisable: boolean }) {
    disableStatuses.value.set(itemId, isDisable);
  };
  function GET_DISABLE_STATUS(itemId: IItem['id']) {
    return disableStatuses.value.get(itemId);
  };

  function RETRIEVE_ITEM(itemId: IBaseStoreItem['id']) {
    if(itemId)
      return this.items.find((item: IBaseStoreItem) => item?.id === itemId)?.item
    return null
    
  }

  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
    RETRIEVE_ITEM
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTask1Store, import.meta.hot));
};

export { useTask1Store }
