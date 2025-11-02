import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

import type { IItem } from '../types/ItemTypes';

interface IFormOutput_Task1Store {
  formIndex: number
  val: any
  warnings: any
}

const useTask1Store = defineStore('taskStore', () => {
  const disableStatuses = ref(new Map<IItem['id'], boolean>);

  function SET_DISABLE_STATUS({ itemId, isDisable }: { itemId: IItem['id'], isDisable: boolean }) {
    disableStatuses.value.set(itemId, isDisable);
  };
  function GET_DISABLE_STATUS(itemId: IItem['id']) {
    return disableStatuses.value.get(itemId);
  };

  function UPGRATE_ITEM({ activeItemId, formOutput }: { activeItemId: IItem['id'], formOutput: IFormOutput_Task1Store }) {
    const itemInd = this.items.findIndex((item: IItem) => item.id === activeItemId);

    if (this.items &&
      this.items[itemInd] &&
      this.items[itemInd].fields &&
      this.items[itemInd].fields[formOutput.formIndex]
    ) {
      this.items[itemInd].fields[formOutput.formIndex].content = formOutput.val;
      this.items[itemInd].fields[formOutput.formIndex].warnings = formOutput.warnings;
    };
  }

  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
    UPGRATE_ITEM
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTask1Store, import.meta.hot));
};

export { useTask1Store }
