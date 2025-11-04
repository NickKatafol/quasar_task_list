import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

import type { IBaseStoreItem } from 'src/stores/baseStorePlugin.pinia';
import type { IItem } from '../types/ItemTypes';

interface IFormOutput_Task1Store {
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

  function UPGRADE_ITEM({ activeItemId, formOutput }: { activeItemId: IItem['id'], formOutput: IFormOutput_Task1Store }) {
    const itemInd = this.items.findIndex((item: IItem) => item.id === activeItemId);

    
    if (this.items &&
      this.items[itemInd] &&
      this.items[itemInd].item?.fields &&
      this.items[itemInd].item.fields[formOutput.formIndex]
    ) {
      this.items[itemInd].item.fields[formOutput.formIndex].content = formOutput.val;
      this.items[itemInd].item.fields[formOutput.formIndex].warning = formOutput.warning;
    };
  }

  function RETRIEVE_ITEM (itemId: IBaseStoreItem['id']) {
    return this.items.find((item: IBaseStoreItem) => item?.id === itemId).item
  }
  
  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
    UPGRADE_ITEM,
    RETRIEVE_ITEM    
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTask1Store, import.meta.hot));
};

export { useTask1Store }
