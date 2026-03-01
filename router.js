import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/pages/index/index'
  },
  {
    path: '/pages/index/index',
    name: 'Index',
    component: () => import('./pages/index/index.vue')
  },
  {
    path: '/pages/house/house',
    name: 'House',
    component: () => import('./pages/house/house.vue')
  },
  {
    path: '/pages/add/add',
    name: 'Add',
    component: () => import('./pages/add/add.vue')
  },
  {
    path: '/pages/edit/edit',
    name: 'Edit',
    component: () => import('./pages/edit/edit.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router