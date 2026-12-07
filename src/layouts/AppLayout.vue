<template>
  <div class="app-shell min-vh-100">
    <header class="app-header border-bottom bg-white">
      <div class="container-fluid d-flex align-items-center justify-content-between px-4 py-3">
        <RouterLink class="brand text-decoration-none" to="/" aria-label="SPADS, accueil">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="brand-name">SPADS</span>
        </RouterLink>
        <nav class="main-navigation" aria-label="Navigation principale">
          <RouterLink v-if="auth.hasPermission('consulter les produits')" class="main-navigation-link" :to="{ name: 'products' }">Produits</RouterLink>
          <RouterLink v-if="auth.hasPermission('consulter les flux')" class="main-navigation-link" :to="{ name: 'flows' }">Flux</RouterLink>
          <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les utilisateurs')" class="main-navigation-link" :to="{ name: 'users' }">Utilisateurs</RouterLink>
          <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les rôles')" class="main-navigation-link" :to="{ name: 'roles' }">Rôles</RouterLink>
          <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les permissions')" class="main-navigation-link" :to="{ name: 'permissions' }">Permissions</RouterLink>
        </nav>
        <div class="d-flex align-items-center gap-3">
          <span class="account-indicator" aria-hidden="true"><i></i></span>
          <span class="account-name d-none d-sm-inline">{{ auth.user?.userName }}</span>
          <button class="btn btn-outline-secondary btn-sm logout-button" type="button" :disabled="loggingOut" @click="signOut">
            <span v-if="loggingOut" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h5M14 8l4 4-4 4m4-4H9" /></svg>
            {{ loggingOut ? 'Déconnexion…' : 'Déconnexion' }}
          </button>
        </div>
      </div>
    </header>
    <main class="container py-5">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const loggingOut = ref(false)

async function signOut(): Promise<void> {
  loggingOut.value = true
  try {
    await auth.logout()
    await router.replace({ name: 'login' })
  } catch {
    await router.replace({ name: 'login', query: { reason: 'logout-failed' } })
  } finally {
    loggingOut.value = false
  }
}
</script>
