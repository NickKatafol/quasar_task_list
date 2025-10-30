import { ref } from 'vue';
import { api } from 'boot/axios';
import { Notify } from 'quasar';
import type { PiniaPluginContext } from 'pinia';
import type { AxiosResponse } from 'axios';
import type { IItem, ICollectionItem } from "../types/ItemTypes";
import type { IFormOutput } from 'src/types/InputFormTypes';

export const BaseStorePlugin = (context: PiniaPluginContext) => {
  // base state
  const items = ref<IItem[]>([]); // single items e.g. books ready to use again.
  const collection = ref<ICollectionItem[]>([]); // array of item announcements e.g. book introductions.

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
  const getItem = async (url: string, taskId: IItem['id']): Promise<boolean> => {
    //Preventing an innesesary fetch while the item is downloaded already
    const item = items.value.some(item => item.id === taskId);

    if (item) {
      return true;
    }

    const fullURL = url.replace(/:[^/]+/, String(taskId));

    return await api
      .get(fullURL)
      .then(async (response: AxiosResponse<any>) => {
        await handleApiResponse<any>(response);

        const resp = response.data.data[0];
        //Push the header as a additional field on the top of the fields.
        resp.fields.unshift({
          id: '1-0',
          type: 'paragraph',
          content: response.data.data[0].name,
          size: {
            lg: 12,
            md: 12,
            sm: 12,
            xs: 12,
          },
          isTitle: true
        });

        items.value.push(resp);

        handleApiSuccess(`${context.store.$id} retrieved the Item successfully`);
        return true;
      })
      .catch(() => {
        handleApiError(`error getting ${context.store.$id}`);
        return false;
      })
      .finally((isSuccess: boolean = false) => {
        return isSuccess
      });
  };

  /**
   * calls GET function and assigns response to item value
   * @param {Enum} url API endpoint
   * @returns {Promise}
   */
  const postItem = async (url: string, taskId: IItem['id']): Promise<boolean> => {
    const fullURL = url.replace(/:[^/]+/, String(taskId));
    const item = items.value.filter(item => item.id === taskId);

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
      .then(async (response: AxiosResponse<{ data: ICollectionItem[] }>) => {
        await handleApiResponse<{ data: ICollectionItem[] }>(response);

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

  const upgrateItem = ({ activeItemId, formIndex, val, warnings }
    : { activeItemId: IItem['id'], formIndex: IFormOutput['formIndex'], val: IFormOutput['val'], warnings: IFormOutput['warnings'] }) => {
    const itemInd = items.value.findIndex(item => item.id === activeItemId);

    if (items.value &&
      items.value[itemInd] &&
      items.value[itemInd].fields &&
      items.value[itemInd].fields[formIndex]
    ) {
      items.value[itemInd].fields[formIndex].content = val
      items.value[itemInd].fields[formIndex].warnings = warnings
    }
  }

  const retriveItem = (itemId: IItem['id']) => items.value.find((item: IItem) => item.id === itemId)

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
