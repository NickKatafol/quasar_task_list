import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

export const useTaskStore = defineStore('taskStore', () => {
  const TaskStoreName = ref('kola')

  function nameChange() {
    return TaskStoreName.value = "===GOOOOOO"
  }
  return {
    TaskStoreName,
    nameChange
  }

});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
}
