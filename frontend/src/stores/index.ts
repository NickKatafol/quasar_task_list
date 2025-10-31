import { defineStore } from '#q-app/wrappers';
import { createPinia } from 'pinia';
import { BaseStorePlugin, type IBaseStoreCollectionItem, type IBaseStoreItem } from './baseStorePlugin.pinia';
import { Ref } from 'vue';

declare module 'pinia' {
  export interface PiniaCustomProperties {
    items: Ref<IBaseStoreItem[]>
    collection: Ref<IBaseStoreCollectionItem[]>
    getItem: (url: string, itemId: IBaseStoreItem['id']) => Promise<IBaseStoreItem>
    getCollection: (url: string) => Promise<boolean>
    postItem: (url: string, itemId: IBaseStoreItem['id']) => Promise<boolean>
    retriveItem: (itemId: IBaseStoreItem['id']) => IBaseStoreItem
  }
};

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
