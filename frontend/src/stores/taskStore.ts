import { defineStore, acceptHMRUpdate } from 'pinia';
import type { IOnFormCallHolder } from 'src/types/InputFormTypes';
import type { ITaskItem } from 'src/types/TaskTypes';
import { ref } from 'vue';

export const useTaskStore = defineStore('taskStore', () => {
  const disableStatuses = ref(new Map<ITaskItem['id'], boolean>)

  function SET_DISABLE_STATUS({taskId, isDisable}: {taskId: ITaskItem['id'], isDisable: boolean}) {
    disableStatuses.value.set(taskId, isDisable)
  }
  function GET_DISABLE_STATUS(taskId: ITaskItem['id']) {
    return disableStatuses.value.get(taskId)
  }

  return {
    disableStatuses,
    SET_DISABLE_STATUS,
    GET_DISABLE_STATUS,
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
}
