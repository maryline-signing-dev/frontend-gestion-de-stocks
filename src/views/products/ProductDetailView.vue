<template>
  <section aria-labelledby="product-title">
    <RouterLink class="back-link" :to="{ name: 'products' }">← Retour au catalogue</RouterLink>

    <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite">
      <span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>
      Chargement du produit…
    </div>
    <div v-else-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
    <template v-else-if="product">
      <div class="d-flex flex-column flex-lg-row align-items-lg-start justify-content-between gap-3 mb-4">
        <div>
          <p class="page-kicker mb-1">PRODUIT</p>
          <h1 id="product-title" class="page-title mb-2">{{ product.designation }}</h1>
          <ProductStatusBadge :status="product.status" />
        </div>
        <div class="d-flex flex-wrap gap-2">
          <RouterLink v-if="canManage && product.status !== 'ARCHIVED'" class="btn btn-outline-primary" :to="{ name: 'product-edit', params: { id: product.idProduct } }">Modifier</RouterLink>
          <button v-if="canManage && product.status === 'ACTIVE'" class="btn btn-outline-secondary" type="button" :disabled="working" @click="changeStatus('INACTIVE')">Désactiver</button>
          <button v-if="canManage && product.status === 'INACTIVE'" class="btn btn-outline-primary" type="button" :disabled="working" @click="changeStatus('ACTIVE')">Activer</button>
          <button v-if="canManage && product.status !== 'ARCHIVED'" class="btn btn-outline-danger" type="button" :disabled="working" @click="archiveProduct">Archiver</button>
          <button v-if="canManage && product.status === 'ARCHIVED'" class="btn btn-primary" type="button" :disabled="working" @click="restoreProduct">Restaurer</button>
        </div>
      </div>

      <div v-if="actionError" class="alert alert-danger" role="alert">{{ actionError }}</div>
      <div v-if="working" class="small text-secondary mb-3" role="status" aria-live="polite">
        <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Enregistrement…
      </div>

      <div class="card product-card border-0">
        <div class="card-body p-3 p-lg-4">
          <h2 class="h5 mb-4">Informations du produit</h2>
          <dl class="row product-details mb-0">
            <dt class="col-sm-4">Unité</dt><dd class="col-sm-8">{{ product.unit }}</dd>
            <dt class="col-sm-4">Quantité de référence</dt><dd class="col-sm-8">{{ formatProductQuantity(product.referenceQuantity) }} {{ product.unit }}</dd>
            <dt class="col-sm-4">Date de référence</dt><dd class="col-sm-8">{{ formatProductDate(product.referenceDate) }}</dd>
            <dt class="col-sm-4">Prix unitaire</dt><dd class="col-sm-8">{{ formatProductPrice(product.price) }}</dd>
            <dt class="col-sm-4">Réceptions</dt><dd class="col-sm-8">{{ product.allowIncoming ? 'Autorisées' : 'Désactivées' }}</dd>
            <dt class="col-sm-4">Livraisons</dt><dd class="col-sm-8">{{ product.allowOutgoing ? 'Autorisées' : 'Désactivées' }}</dd>
            <dt class="col-sm-4">Description</dt><dd class="col-sm-8 product-description">{{ product.description || 'Aucune description.' }}</dd>
            <template v-if="product._count">
              <dt class="col-sm-4">Flux associés</dt><dd class="col-sm-8">{{ product._count.flows }}</dd>
            </template>
          </dl>
        </div>
      </div>
      <div v-if="canAnalyzeAvailability || canAnalyzeRuptures || canAnalyzeRotation" class="card product-card border-0 mt-4">
        <div class="card-body p-3 p-lg-4">
          <h2 class="h5 mb-3">Analyses de stock</h2>
          <div class="d-flex flex-wrap gap-2">
            <RouterLink v-if="canAnalyzeAvailability" class="btn btn-outline-primary" :to="{ name: 'product-availability', params: { id: product.idProduct } }">Disponibilité</RouterLink>
            <RouterLink v-if="canAnalyzeRuptures" class="btn btn-outline-primary" :to="{ name: 'product-ruptures', params: { id: product.idProduct } }">Ruptures et date estimée</RouterLink>
            <RouterLink v-if="canAnalyzeRotation" class="btn btn-outline-primary" :to="{ name: 'product-rotation', params: { id: product.idProduct } }">Rotation</RouterLink>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ProductStatusBadge from '@/components/products/ProductStatusBadge.vue'
import { productService } from '@/services/products'
import { useAuthStore } from '@/stores/auth'
import { getApiErrorMessage } from '@/utils/api-error'
import { formatProductDate, formatProductPrice, formatProductQuantity } from '@/utils/product-format'
import type { Product, ProductStatus } from '@/types/product'

const MANAGE_PRODUCTS = 'gérer les produits'
const auth = useAuthStore()
const route = useRoute()
const product = ref<Product | null>(null)
const loading = ref(true)
const working = ref(false)
const errorMessage = ref('')
const actionError = ref('')
const canManage = auth.hasPermission(MANAGE_PRODUCTS)
const canAnalyzeAvailability = auth.hasPermission('consulter la disponibilité')
const canAnalyzeRuptures = auth.hasPermission('consulter les ruptures')
const canAnalyzeRotation = auth.hasPermission('analyser la rotation')

async function loadProduct(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    product.value = await productService.get(String(route.params.id))
  } catch (error: unknown) {
    errorMessage.value = getApiErrorMessage(error, 'Impossible de charger le produit.')
  } finally {
    loading.value = false
  }
}

async function runAction(action: () => Promise<Product>): Promise<void> {
  if (!product.value) return
  actionError.value = ''
  working.value = true
  try {
    product.value = await action()
  } catch (error: unknown) {
    actionError.value = getApiErrorMessage(error, 'Impossible de modifier le produit.')
  } finally {
    working.value = false
  }
}

async function changeStatus(status: Exclude<ProductStatus, 'ARCHIVED'>): Promise<void> {
  if (!product.value) return
  const actionLabel = status === 'INACTIVE' ? 'désactiver' : 'réactiver'
  if (!window.confirm(`Voulez-vous ${actionLabel} « ${product.value.designation} » ?`)) return
  await runAction(() => productService.setStatus(product.value!.idProduct, status))
}

async function archiveProduct(): Promise<void> {
  if (!product.value) return
  if (!window.confirm(`Archiver « ${product.value.designation} » ? Le produit et son historique seront conservés.`)) return
  await runAction(() => productService.archive(product.value!.idProduct))
}

async function restoreProduct(): Promise<void> {
  if (!product.value) return
  if (!window.confirm(`Restaurer « ${product.value.designation} » ?`)) return
  await runAction(() => productService.restore(product.value!.idProduct))
}

onMounted(() => void loadProduct())
</script>
