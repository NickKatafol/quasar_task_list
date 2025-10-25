import { defineStore, acceptHMRUpdate } from 'pinia';
import type { IItem } from 'src/types/ItemTypes';
import { ref } from 'vue';

const useTaskStore = defineStore('taskStore', () => {
  const disableStatuses = ref(new Map<IItem['id'], boolean>);

  function SET_DISABLE_STATUS({taskId, isDisable}: {taskId: IItem['id'], isDisable: boolean}) {
    disableStatuses.value.set(taskId, isDisable);
  };
  function GET_DISABLE_STATUS(taskId: IItem['id']) {
    return disableStatuses.value.get(taskId);
  };

  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
};

export {useTaskStore}
