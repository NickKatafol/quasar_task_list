import { ref } from 'vue';
import { api } from 'boot/axios';
import { Notify } from 'quasar';
import type { PiniaPluginContext } from 'pinia';
import type { AxiosResponse } from 'axios';

export interface IBaseStoreItem {id: number}
export interface IBaseStoreollectionItem {id: number}

export const BaseStorePlugin = (context: PiniaPluginContext) => {
  // base state
  const items = ref<IBaseStoreItem[]>([]);            // single items e.g. books ready to use again.
  const collection = ref<IBaseStoreollectionItem[]>([]); // array of item announcements e.g. book introductions.

  // util
  /**
   * determines if the API has returned a successful result
   * @param {Object} response to test
   * @returns {Promise}
   */
  const handleApiResponse = <R>(response: AxiosResponse<R>): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (response.status) {
        resolve(response);
      } else {
        reject(new Error('Api call failed'));
      }
    });
  };
  /**
   * displays error notification
   * @param {String} message to display
   */
  const handleApiError = (message: string) => {
    Notify.create({
      type: 'negative',
      message: message,
    });
  };

  /**
   * displays success notification
   * @param {String} message to display
   */
  const handleApiSuccess = (message: string) => {
    console.warn(message);
    Notify.create({
      type: 'positive',
      message: message,
    });
  };

  // actions
  /**
   * calls GET function and assigns response to item value
   * @param {enum} url API endpoint
   * @returns {Promise}
   */
  const getItem = async (url: string, itemId: IBaseStoreItem['id']): Promise<item> => {
    //Preventing an innesesary fetch while the item is downloaded already
    const isItem = items.value.some((item: IBaseStoreItem) => item.id === itemId);

    if (isItem) {
      return {id: itemId};
    }

    const fullURL = url.replace(/:[^/]+/, String(itemId));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<any>) => {
        await handleApiResponse<any>(response);

        items.value.push(response.data.data[0]);

        handleApiSuccess(`${context.store.$id} retrieved the Item successfully`);
        return response.data.data[0];
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return {id: null};
      })
      // @ts-expect-error: TS
      .finally((item: IBaseStoreItem | null) => {
        return item
      });
  };

  /**
   * calls GET function and assigns response to item value
   * @param {Enum} url API endpoint
   * @returns {Promise}
   */
  const postItem = async (url: string, itemId: IBaseStoreItem['id']): Promise<boolean> => {
    const fullURL = url.replace(/:[^/]+/, String(itemId));
    const item = items.value.filter((item: IBaseStoreItem) => item.id === itemId);

    return await api
      .post(fullURL, item)
      .then(async (response: AxiosResponse<{ message: string, status: boolean }>) => {
        await handleApiResponse<{ message: string, status: boolean }>(response);

        handleApiSuccess(`${context.store.$id} get the server responce: "${response.data.message}".`);

        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return false;
      })
      .finally((isSuccess: boolean = true) => {
        return isSuccess;
      });
  };

  /**
   * calls GET function and assigns response to collection value
   * @param {Enum} url API endpoint
   * @returns {Promise}
   */
  const getCollection = async (url: string): Promise<boolean> => {

    if (collection.value.length) {
      return Promise.resolve(true);
    };

    return await api
      .get(url)
      .then(async (response: AxiosResponse<{ data: IBaseStoreollectionItem[] }>) => {
        await handleApiResponse<{ data: IBaseStoreollectionItem[] }>(response);

        collection.value = response.data.data;

        handleApiSuccess(`${context.store.$id}s retrieved the Collection successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}s`);
        return false;
      })
      .finally((isSuccess: boolean = false) => {
        return isSuccess;
      });
  };


  /**
   * We can do it mach easier using ES6 classes
   */
  const upgrateItem = <T> ({ activeItemId, formOutput }: { activeItemId: IBaseStoreItem['id'], formOutput: T }) => {
    const itemInd = items.value.findIndex((item: IBaseStoreItem) => item.id === activeItemId);

    if (items.value &&
      items.value[itemInd] &&
      items.value[itemInd].fields &&
      items.value[itemInd].fields[formOutput.formIndex]
    ) {
      items.value[itemInd].fields[formOutput.formIndex].content = formOutput.val;
      items.value[itemInd].fields[formOutput.formIndex].warnings = formOutput.warnings;
    };
  }

  const retriveItem = (itemId: IBaseStoreItem['id']) => items.value.find((item: IBaseStoreItem) => item?.id === itemId);

  return {
    // State
    items,
    collection,

    // Actions
    getItem,
    getCollection,
    postItem,
    upgrateItem,
    retriveItem
  };
};
