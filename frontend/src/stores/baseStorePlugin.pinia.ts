import { ref } from 'vue';
import { api } from 'boot/axios';
import { Notify } from 'quasar';

import type { PiniaPluginContext } from 'pinia';
import type { AxiosResponse } from 'axios';
import type { ETaskAPIs } from "../types/TaskAPIs";
import type { ITaskItem, ITaskCollectionItem } from "../types/TaskTypes";
import type { IOnFormCallHolder } from 'src/types/InputFormTypes';


export const BaseStorePlugin = (context: PiniaPluginContext) => {
  // base state
  const items = ref<ITaskItem[]>([]); // single items e.g. books ready to use again.
  const collection = ref<ITaskCollectionItem[]>([]); // array of item announcements e.g. book introductions.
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
   * @returns {Promise}
   */
  const getItem = async (url: ETaskAPIs, taskId: ITaskItem['id']): Promise<boolean> => {
    loading.value = true;

    //Preventing an innesesary fetch while the item is downloaded already
    const item = items.value.find(item => item.id === taskId);

    if (item) {
      loading.value = false;
      return true;
    }

    const fullURL = url.replace(/:[^/]+/, String(taskId));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<any>) => {
        await handleApiResponse(response);

        items.value.push(response.data.data[0]);

        handleApiSuccess(`${context.store.$id} retrieved successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return false;
      })
      .finally((isSuccess: boolean = false) => {
        loading.value = false;
        return isSuccess
      });
  };


  /**
   * calls GET function and assigns response to item value
   * @param {Enum} url API endpoint
   * @returns {Promise}
   */
  const postItem = async (url: ETaskAPIs, taskId: ITaskItem['id'], pureformResponseCollections: Omit<IOnFormCallHolder, 'formErrorCount' & 'isOptional'>[]): Promise<boolean> => {
    const fullURL = url.replace(/:[^/]+/, String(taskId));

    return await api
      .post(fullURL, pureformResponseCollections)
      .then(async (response: AxiosResponse<{message: string, status: boolean}>) => {
        await handleApiResponse(response);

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
  const getCollection = async (url: ETaskAPIs): Promise<boolean> => {
    loading.value = true;

    if (collection.value.length) {
      loading.value = false;
      return Promise.resolve(true);
    };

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
      .finally((isSuccess: boolean = false) => {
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
