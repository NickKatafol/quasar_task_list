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
          detailedItemComponentPath: './ItemDetailedByForms.vue',
          itemCardComponentPath: './ItemCard.vue',
          inputComponentPath: './AI_InputForm.vue',
          formMarginX: '1rem',
          validatorSetPath: '../../../utils/validators/validatorSet'
        }
      }
    ],
    props: {
      imgPath: '/src/assets/imgs/logo.png',
    }
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/Error/ErrorNotFound.vue'),
  },
];

export default routes;
