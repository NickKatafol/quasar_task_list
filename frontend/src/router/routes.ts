import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('components/InterfaceFree_Components/MainLayout.vue'),
    children: [
      {
        path: '', component: () => import('components/TaskInterface_Components/ListAndItem.vue'),
        props: {
          listTitle: 'Task',
          pageId: 'Task1',
          APIPath: '../../pages/Task1Page/APIsTypes',
          detailedItemComponentName: 'ItemDetailedByForms',
          itemCardComponentName: 'ItemCard',
        }
      }
    ],
    props: {
      imgName: 'logo.png',
    }
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorPage/ErrorNotFound.vue'),
  },
];

export default routes;
