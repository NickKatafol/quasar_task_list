import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';

export const useTaskStore = defineStore('taskStore', () => {


  return {
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
}
