<template>
  <section class="home-content" aria-labelledby="home-title">
    <p class="home-kicker">ESPACE DE TRAVAIL</p>
    <h1 id="home-title">Bienvenue, {{ auth.user?.userName }}</h1>
    <p class="home-description">Accédez aux modules disponibles selon les autorisations de votre compte.</p>
    <div v-if="route.query.access === 'denied'" class="alert alert-warning" role="alert">
      Votre compte ne dispose pas des permissions nécessaires pour accéder à cette page.
    </div>
    <div v-if="route.query.created === 'true'" class="alert alert-success" role="status">Le produit a été créé.</div>
    <div v-if="route.query.flowCreated === 'true'" class="alert alert-success" role="status">Le flux a été enregistré.</div>
    <RouterLink v-if="canConsultProducts || canManageProducts" class="home-module-link" :to="moduleDestination">
      <span class="home-module-icon" aria-hidden="true">▤</span>
      <span><strong>{{ canConsultProducts ? 'Produits' : 'Ajouter un produit' }}</strong><small>{{ canConsultProducts ? 'Consulter et gérer le catalogue' : 'Créer une fiche produit' }}</small></span>
      <span class="ms-auto" aria-hidden="true">→</span>
    </RouterLink>
    <RouterLink v-if="auth.hasPermission('consulter les flux') || auth.hasPermission('gérer les flux')" class="home-module-link" :to="auth.hasPermission('consulter les flux') ? {name:'flows'} : {name:'flow-create'}"><span><strong>Flux</strong><small>{{auth.hasPermission('consulter les flux')?'Consulter et gérer les mouvements de stock':'Enregistrer un mouvement de stock'}}</small></span><span class="ms-auto" aria-hidden="true">→</span></RouterLink>
    <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les utilisateurs')" class="home-module-link" :to="{name:'users'}"><span><strong>Utilisateurs</strong><small>Comptes, rôles et permissions directes</small></span><span class="ms-auto" aria-hidden="true">→</span></RouterLink>
    <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les rôles')" class="home-module-link" :to="{name:'roles'}"><span><strong>Rôles</strong><small>Rôles et permissions associées</small></span><span class="ms-auto" aria-hidden="true">→</span></RouterLink>
    <RouterLink v-if="auth.hasRole('Superadministrateur') && auth.hasPermission('gérer les permissions')" class="home-module-link" :to="{name:'permissions'}"><span><strong>Permissions</strong><small>Catalogue des autorisations</small></span><span class="ms-auto" aria-hidden="true">→</span></RouterLink>
    <p v-if="!hasAnyModule" class="home-description mb-0">Aucun module n’est accessible avec les permissions actuelles.</p>
  </section>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'

const auth = useAuthStore()
const route = useRoute()
const canConsultProducts = computed(() => auth.hasPermission('consulter les produits'))
const canManageProducts = computed(() => auth.hasPermission('gérer les produits'))
const moduleDestination = computed(() => canConsultProducts.value ? { name: 'products' } : { name: 'product-create' })
const hasAnyModule = computed(() => canConsultProducts.value || canManageProducts.value || auth.hasPermission('consulter les flux') || auth.hasPermission('gérer les flux') || (auth.hasRole('Superadministrateur') && ['gérer les utilisateurs', 'gérer les rôles', 'gérer les permissions'].some((permission) => auth.hasPermission(permission))))
</script>
