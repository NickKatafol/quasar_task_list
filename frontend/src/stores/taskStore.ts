import { defineStore, acceptHMRUpdate } from 'pinia';
import { ITaskCollectionItem } from 'src/types/TaskTypes';
import { ref } from 'vue';
import { BaseStorePlugin } from './baseStorePlugin.pinia';

export const useTaskStore = defineStore('taskStore', (context) => {


  return {
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskStore, import.meta.hot));
}
