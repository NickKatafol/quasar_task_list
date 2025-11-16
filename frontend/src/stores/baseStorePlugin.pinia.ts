import { ref } from 'vue';
import { api } from 'boot/axios';
import { Notify } from 'quasar';
import type { PiniaPluginContext } from 'pinia';
import type { AxiosResponse } from 'axios';

export interface IBaseStoreItem {id: number}
export interface IBaseStoreCollectionItem {id: number}

export const BaseStorePlugin = (context: PiniaPluginContext) => {
  // base state
  const items = ref<IBaseStoreItem[]>([]);                // single items e.g. books ready to use again.
  const collection = ref<IBaseStoreCollectionItem[]>([]); // array of item announcements e.g. book introductions.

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
  const getItem = async (url: string, itemId: IBaseStoreItem['id'], adaptClass: any, classParameters: any): Promise<boolean> => {
    //Preventing an innesesary fetch while the item is downloaded already
    const isItem = items.value.some((item: IBaseStoreItem) => item.id === itemId);

    if (isItem) {
      return true;
    }

    const fullURL = url.replace(/:[^/]+/, String(itemId));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<any>) => {
        await handleApiResponse<any>(response);

        items.value.push(
          adaptClass ?
          new adaptClass(response.data.data[0], classParameters) : 
          response.data.data[0]
        );

        handleApiSuccess(`${context.store.$id} retrieved the Item successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting getItem at the ${context.store.$id}`);
        return false;
      })
      .finally((isSuccess: boolean = true) => {
        return isSuccess;
      });
  };

  /**
   * calls POST function
   * @param {Enum} url API endpoint
   * @returns {Promise}
   */
  const postItem = async (url: string, itemId: IBaseStoreItem['id'], adaptClass: any): Promise<boolean> => {
    const fullURL = url.replace(/:[^/]+/, String(itemId));
    const item = items.value.filter((item: IBaseStoreItem) => item.id === itemId);

    const pl = adaptClass ? new adaptClass(item) : item

    return await api
      .post(fullURL, pl)
      .then(async (response: AxiosResponse<{ message: string, status: boolean }>) => {
        await handleApiResponse<{ message: string, status: boolean }>(response);

        handleApiSuccess(`${context.store.$id} get the server responce: "${response.data.message}".`);

        return true;
      })
      .catch(() => {
        handleApiError(`error getting postItem at the ${context.store.$id}`);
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
      .then(async (response: AxiosResponse<{ data: IBaseStoreCollectionItem[] }>) => {
        await handleApiResponse<{ data: IBaseStoreCollectionItem[] }>(response);

        collection.value = response.data.data;

        handleApiSuccess(`${context.store.$id}s retrieved the Collection successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting getCollection at the ${context.store.$id}s`);
        return false;
      })
      .finally((isSuccess: boolean = false) => {
        return isSuccess;
      });
  };



  return {
    // State
    items,
    collection,

    // Actions
    getItem,
    getCollection,
    postItem,
  };
};
