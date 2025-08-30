import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/virtual-scroll'
  },
  {
    path: '/virtual-scroll',
    name: 'VirtualScroll',
    component: () => import('../views/VirtualScrollDemo.vue'),
    meta: {
      title: '虚拟滚动演示'
    }
  },
  {
    path: '/virtual-scroll-animation',
    name: 'VirtualScrollAnimation',
    component: () => import('../views/VirtualScrollAnimationDemo.vue'),
    meta: {
      title: '虚拟滚动动画原理'
    }
  },
  {
    path: '/directives',
    name: 'Directives',
    component: () => import('../views/DirectiveDemo.vue'),
    meta: {
      title: '自定义指令演示'
    }
  },
  {
    path: '/file-upload',
    name: 'FileUpload',
    component: () => import('../views/LargeFileUploadDemo.vue'),
    meta: {
      title: '大文件上传演示'
    }
  },
  {
    path: '/dynamic-components',
    name: 'DynamicComponents',
    component: () => import('../views/DynamicComponentsDemo.vue'),
    meta: {
      title: '动态组件演示'
    }
  },
  {
    path: '/form-linkage',
    name: 'FormLinkage',
    component: () => import('../views/DynamicFormLinkageDemo.vue'),
    meta: {
      title: '动态表单联动演示'
    }
  },
  {
    path: '/async-table',
    name: 'AsyncTable',
    component: () => import('../views/AsyncTableDemo.vue'),
    meta: {
      title: '异步表格数据处理'
    }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutPage.vue'),
    meta: {
      title: '关于项目'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundPage.vue'),
    meta: {
      title: '页面未找到'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
