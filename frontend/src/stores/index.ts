import { defineStore } from '#q-app/wrappers';
import { createPinia } from 'pinia';
import { BaseStorePlugin, type collection, type item } from './baseStorePlugin.pinia';

declare module 'pinia' {
  export interface PiniaCustomProperties {
    items: item[]
    collection: collection[]
    getItem: (url: string, itemId: item['id']) => Promise<boolean>
    getCollection: (url: string) => Promise<boolean>
    postItem: (url: string, itemId: item['id']) => Promise<boolean>
    upgrateItem: <T> ({ itemId, pl }: { itemId: item['id'], pl: T }) => void
    retriveItem: (itemId: item['id']) => item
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
