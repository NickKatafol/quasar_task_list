import { defineStore } from '#q-app/wrappers';
import { createPinia } from 'pinia';
import { BaseStorePlugin } from './baseStorePlugin.pinia';
import type {IItem, ICollectionItem} from '../types/ItemTypes';
import type { IFormOutput } from 'src/types/InputFormTypes';

declare module 'pinia' {
  export interface PiniaCustomProperties {
    items: IItem[]
    collection: ICollectionItem[]
    getItem: (url: string, taskId: IItem['id']) => Promise<boolean>
    getCollection: (url: string) => Promise<boolean>
    postItem: (url: string, taskId: IItem['id'], formResponseCollection: Record<string, IFormOutput>) => Promise<boolean>
    upgrateItem: ({ activeItemId, formIndex, val, warnings }
    : { activeItemId: IItem['id'], formIndex: IFormOutput['formIndex'], val: IFormOutput['val'], warnings: IFormOutput['warnings'] }) => void
    retriveItem: (itemId: IItem['id']) => IItem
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
