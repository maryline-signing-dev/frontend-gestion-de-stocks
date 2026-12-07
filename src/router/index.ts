import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import ProductListView from '@/views/products/ProductListView.vue'
import ProductDetailView from '@/views/products/ProductDetailView.vue'
import ProductFormView from '@/views/products/ProductFormView.vue'
import UserListView from '@/views/admin/users/UserListView.vue'
import UserFormView from '@/views/admin/users/UserFormView.vue'
import UserDetailView from '@/views/admin/users/UserDetailView.vue'
import RoleListView from '@/views/admin/roles/RoleListView.vue'
import RoleFormView from '@/views/admin/roles/RoleFormView.vue'
import RoleDetailView from '@/views/admin/roles/RoleDetailView.vue'
import PermissionListView from '@/views/admin/permissions/PermissionListView.vue'
import PermissionFormView from '@/views/admin/permissions/PermissionFormView.vue'
import FlowListView from '@/views/flows/FlowListView.vue'
import FlowFormView from '@/views/flows/FlowFormView.vue'
import FlowDetailView from '@/views/flows/FlowDetailView.vue'
import AvailabilityView from '@/views/analysis/AvailabilityView.vue'
import RotationView from '@/views/analysis/RotationView.vue'
import RuptureView from '@/views/analysis/RuptureView.vue'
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
        { path: 'products/:id/availability', name: 'product-availability', component: AvailabilityView, meta: { permissions: ['consulter les produits', 'consulter la disponibilité'] } },
        { path: 'products/:id/rotation', name: 'product-rotation', component: RotationView, meta: { permissions: ['consulter les produits', 'analyser la rotation'] } },
        { path: 'products/:id/ruptures', name: 'product-ruptures', component: RuptureView, meta: { permissions: ['consulter les produits', 'consulter les ruptures'] } },
        { path: 'users', name: 'users', component: UserListView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les utilisateurs'] } },
        { path: 'users/new', name: 'user-create', component: UserFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les utilisateurs'] } },
        { path: 'users/:id', name: 'user-detail', component: UserDetailView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les utilisateurs'] } },
        { path: 'users/:id/edit', name: 'user-edit', component: UserFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les utilisateurs'] } },
        { path: 'roles', name: 'roles', component: RoleListView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les rôles'] } },
        { path: 'roles/new', name: 'role-create', component: RoleFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les rôles'] } },
        { path: 'roles/:id', name: 'role-detail', component: RoleDetailView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les rôles'] } },
        { path: 'roles/:id/edit', name: 'role-edit', component: RoleFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les rôles'] } },
        { path: 'permissions', name: 'permissions', component: PermissionListView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les permissions'] } },
        { path: 'permissions/new', name: 'permission-create', component: PermissionFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les permissions'] } },
        { path: 'permissions/:id/edit', name: 'permission-edit', component: PermissionFormView, meta: { roles: ['Superadministrateur'], permissions: ['gérer les permissions'] } },
        { path: 'flows', name: 'flows', component: FlowListView, meta: { permissions: ['consulter les flux'] } },
        { path: 'flows/new', name: 'flow-create', component: FlowFormView, meta: { permissions: ['gérer les flux'] } },
        { path: 'flows/:id', name: 'flow-detail', component: FlowDetailView, meta: { permissions: ['consulter les flux'] } },
        { path: 'flows/:id/edit', name: 'flow-edit', component: FlowFormView, meta: { permissions: ['consulter les flux', 'gérer les flux'] } },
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
  if (to.meta.roles?.some((role) => !auth.hasRole(role))) return { name: 'home', query: { access: 'denied' } }
  if (to.meta.permissions?.some((permission) => !auth.hasPermission(permission))) {
    return { name: 'home', query: { access: 'denied' } }
  }

  return true
})
