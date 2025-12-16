import { createRouter, createWebHistory } from 'vue-router'
import FlowPage from '../views/FlowPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/node/:nodeId',
      name: 'home',
      component: FlowPage,
      props: (route) => ({ nodeId: route.params.nodeId as string }),
    },
  ],
})

export default router
