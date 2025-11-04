import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '', component: () => import('components/ListAndItem.vue'),
        props: {
          listTitle: 'Task',
          pageId: 'Task1',
          pathToPage: '../pages/Task1',
          detailedItemComponentName: 'ItemDetailedByForms',
          itemCardComponentName: 'ItemCard',
          inputComponentName: 'AI_InputForm',
          formMarginX: '1rem',
          validatorSetPath: '../../../utils/validators/validatorSet'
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
    component: () => import('pages/Error/ErrorNotFound.vue'),
  },
];

export default routes;
