import { defineStore, acceptHMRUpdate } from 'pinia';

export const useTaskStore = defineStore('taskStore', (context) => {


  return {
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
}
