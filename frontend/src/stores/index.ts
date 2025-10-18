import { defineStore } from '#q-app/wrappers';
import { createPinia } from 'pinia';
import { BaseStorePlugin } from './baseStorePlugin.pinia';
import type {ITaskItem, ITaskCollectionItem} from '../types/TaskTypes';
import { ETaskAPIs } from "../types/TaskAPIs"; 

declare module 'pinia' {
  export interface PiniaCustomProperties {
    items: ITaskItem[]
    collection: ITaskCollectionItem[]
    loading: boolean
    getItem: (url: ETaskAPIs) => Promise<boolean>
    getCollection: (url: ETaskAPIs) => Promise<boolean>
    postItem: (url: ETaskAPIs) => Promise<boolean>
  }
}

/*
 * If not building with SSR mode, you can
 * directly export the Store instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Store instance.
 */

export default defineStore((/* { ssrContext } */) => {
  const pinia = createPinia();

  // @ts-expect-error: Temporary workaround
  pinia.use(BaseStorePlugin);

  return pinia;
});
