import { defineStore, acceptHMRUpdate } from 'pinia';
import type { IItem } from 'src/components/types/ItemTypes';
import { ref } from 'vue';



/**
 * This Store is for a detailedItemComponent
 * but got a name after the Page Id
 * becouse of we can hold several pages used the same detailedItemComponent.
 * The data of this Stores should be separated.
 * 
 * The Store for ListWithItemDetailsPage.vue is from Plugin,
 * and it get nested into the detailedItemComponent Store of the Page.
 */


const useTask1Store = defineStore('taskStore', {
  actions: {
    UPGRATE_ITEM: ({ activeItemId, formOutput }: { activeItemId: IItem['id'], formOutput: any }) => {

      console.log('this ====', this)
    }

  }
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTask1Store, import.meta.hot));
};

export { useTask1Store }
