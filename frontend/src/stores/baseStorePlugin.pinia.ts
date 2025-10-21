import { ref } from 'vue';
import { api } from 'boot/axios';
import { Notify } from 'quasar';

import type { PiniaPluginContext } from 'pinia';
import type { AxiosResponse } from 'axios';
import { ETaskAPIs } from "../types/TaskAPIs";
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";


export const BaseStorePlugin = (context: PiniaPluginContext) => {
  // base state
  const items = ref<ITaskItem[]>([]); // single item e.g. book in books
  const collection = ref<ITaskCollectionItem[]>([]); // array of items e.g. books
  const loading = ref(false); // loading status of current store

  // util
  /**
   * determines if the API has returned a successful result
   * @param {Object} response to test
   * @returns {Promise}
   */
  const handleApiResponse = <R>(response: AxiosResponse<R>) => {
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
   */
  const getItem = async (url: ETaskAPIs, id: ITaskItem['id']): Promise<ITaskItem | null> => {
    loading.value = true;

    //Preventing an innesesary fetch while the item is downloaded already
    let item = items.value.find(item => item.id === id);

    if (item){
      loading.value = false;
      return Promise.resolve(item);
    }

    const fullURL = url.replace(/:[^\/]+/, String(id));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<any>) => {
        await handleApiResponse(response);

        items.value.push(response.data.data[0]);

        handleApiSuccess(`${context.store.$id} retrieved successfully`);
        return response.data.data[0];
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return null;
      })
      // @ts-expect-error: Temporary workaround
      .finally((item: ITaskItem | null) => {
        loading.value = false;
        if (item)
          return item;
        return null
      });
  };

  /**
   * calls GET function and assigns response to item value
   * @param {Enum} url API endpoint
   */
  const postItem = async (url: ETaskAPIs, taskId: ITaskItem['id'], formDataCollection: any): Promise<boolean> => {
    loading.value = true;

    const fullURL = url.replace(/:[^\/]+/, String(taskId));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<ITaskItem>) => {
        await handleApiResponse(response);

        // items.value.push(response.data);
        // (!)in the response is not the data refreshed

        console.log('saved data =====', formDataCollection)

        handleApiSuccess(`${context.store.$id} SAVED successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return false;
      })
      // @ts-expect-error: Temporary workaround
      .finally((isSuccess: boolean) => {
        loading.value = false;
        return isSuccess;
      });
  };

  /**
   * calls GET function and assigns response to collection value
   * @param {Enum} url API endpoint
   */
  const getCollection = async (url: ETaskAPIs): Promise<boolean> => {
    loading.value = true;

    if (collection.value.length){
      loading.value = false;
      return Promise.resolve(true);
    }

    return await api
      .get(url)
      .then(async (response: AxiosResponse<{ data: ITaskCollectionItem[] }>) => {
        await handleApiResponse(response);

        collection.value = response.data.data;

        handleApiSuccess(`${context.store.$id}s retrieved successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}s`);
        return false;
      })
      // @ts-expect-error: Temporary workaround
      .finally((isSuccess: boolean) => {
        loading.value = false;
        return isSuccess;
      });
  };

  return {
    // State
    items,
    collection,
    loading,

    // Actions
    getItem,
    getCollection,
    postItem,
  };
};
