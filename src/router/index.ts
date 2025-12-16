import { createRouter, createWebHistory } from 'vue-router'
import FlowPage from '../views/FlowPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'flow',
      component: FlowPage,
      props: (route) => ({ nodeId: route.params.nodeId as string | undefined }),
    },

    {
      path: '/:nodeId',
      name: 'flow-node',
      component: FlowPage,
      props: (route) => ({ nodeId: route.params.nodeId as string | undefined }),
    },
  ],
  scrollBehavior: (to, from) => ({ left: 0, top: 0 }),
})

export default router
