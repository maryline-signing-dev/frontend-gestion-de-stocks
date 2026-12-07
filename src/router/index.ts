import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import ProductListView from '@/views/products/ProductListView.vue'
import ProductDetailView from '@/views/products/ProductDetailView.vue'
import ProductFormView from '@/views/products/ProductFormView.vue'
import { useAuthStore } from '@/stores/auth'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'products', name: 'products', component: ProductListView, meta: { permissions: ['consulter les produits'] } },
        { path: 'products/new', name: 'product-create', component: ProductFormView, meta: { permissions: ['gérer les produits'] } },
        { path: 'products/:id', name: 'product-detail', component: ProductDetailView, meta: { permissions: ['consulter les produits'] } },
        { path: 'products/:id/edit', name: 'product-edit', component: ProductFormView, meta: { permissions: ['consulter les produits', 'gérer les produits'] } },
      ],
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.initialize()

  if (to.name === 'login' && auth.isAuthenticated) return { name: 'home' }
  if (to.meta.public) return true
  if (!auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } }
  if (to.meta.permissions?.some((permission) => !auth.hasPermission(permission))) {
    return { name: 'home', query: { access: 'denied' } }
  }

  return true
})
