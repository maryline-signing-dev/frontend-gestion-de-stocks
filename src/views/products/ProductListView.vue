<template>
  <section aria-labelledby="products-title">
    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        <p class="page-kicker mb-1">CATALOGUE</p>
        <h1 id="products-title" class="page-title mb-0">Produits</h1>
      </div>
      <RouterLink v-if="auth.hasPermission(MANAGE_PRODUCTS)" class="btn btn-primary" :to="{ name: 'product-create' }">
        <span aria-hidden="true" class="me-2">+</span>Ajouter un produit
      </RouterLink>
    </div>

    <div class="card product-card border-0">
      <div class="card-body p-3 p-lg-4">
        <div class="consultation-toolbar mb-3">
          <form class="product-search" role="search" @submit.prevent="applySearch">
            <label class="visually-hidden" for="product-search">Rechercher un produit par désignation, description ou unité</label>
            <div class="input-group">
              <span class="input-group-text search-input-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
              </span>
              <input id="product-search" v-model="searchInput" class="form-control" type="search" placeholder="Désignation, description ou unité" />
              <button class="btn btn-primary search-submit" type="submit" aria-label="Lancer la recherche">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
              </button>
            </div>
          </form>
          <button
            class="btn btn-outline-secondary options-toggle"
            :class="{ 'options-toggle-active': optionsOpen || activeOptionCount > 0 }"
            type="button"
            :aria-expanded="optionsOpen"
            aria-controls="product-consultation-options"
            :aria-label="`Options de consultation${activeOptionCount ? `, ${activeOptionCount} personnalisée(s)` : ''}`"
            @click="toggleOptions"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="8" cy="18" r="2" /></svg>
            <span>Options</span>
            <span v-if="activeOptionCount" class="badge rounded-pill text-bg-primary">{{ activeOptionCount }}</span>
          </button>
        </div>

        <form v-show="optionsOpen" id="product-consultation-options" class="consultation-panel mb-4" @submit.prevent="applyOptions">
          <div class="d-flex align-items-start justify-content-between gap-3 mb-3">
            <div>
              <h2 class="h6 mb-1">Options de consultation</h2>
              <p class="small text-secondary mb-0">Affinez et ordonnez les résultats du catalogue. Les groupes portent sur la page affichée.</p>
            </div>
            <button class="btn-close" type="button" aria-label="Fermer les options" @click="optionsOpen = false"></button>
          </div>
          <div class="row g-3 align-items-end">
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="status-filter">État</label>
              <select id="status-filter" v-model="draftStatusFilter" class="form-select">
                <option value="">Tous les états</option>
                <option value="ACTIVE">Actifs</option>
                <option value="INACTIVE">Inactifs</option>
                <option value="ARCHIVED">Archivés</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="incoming-filter">Réceptions autorisées</label>
              <select id="incoming-filter" v-model="draftAllowIncoming" class="form-select">
                <option value="">Indifférent</option>
                <option value="true">Oui</option>
                <option value="false">Non</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="outgoing-filter">Livraisons autorisées</label>
              <select id="outgoing-filter" v-model="draftAllowOutgoing" class="form-select">
                <option value="">Indifférent</option>
                <option value="true">Oui</option>
                <option value="false">Non</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="unit-filter">Unité</label>
              <input id="unit-filter" v-model.trim="draftUnitFilter" class="form-control" type="text" placeholder="Filtrer par unité exacte" />
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="sort-field">Trier par</label>
              <select id="sort-field" v-model="draftSortBy" class="form-select">
                <option value="designation">Désignation</option>
                <option value="createdAt">Date de création</option>
                <option value="referenceDate">Date de référence</option>
                <option value="referenceQuantity">Quantité de référence</option>
                <option value="status">État</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="sort-order">Ordre</label>
              <select id="sort-order" v-model="draftSortOrder" class="form-select">
                <option value="asc">Croissant</option>
                <option value="desc">Décroissant</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="group-field">Grouper par</label>
              <select id="group-field" v-model="draftGroupBy" class="form-select">
                <option value="">Aucun groupement</option>
                <option value="status">État</option>
                <option value="allowIncoming">Réceptions autorisées</option>
                <option value="allowOutgoing">Livraisons autorisées</option>
                <option value="unit">Unité</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="page-limit">Lignes par page</label>
              <input id="page-limit" v-model.number="draftPageLimit" class="form-control" type="number" min="1" max="100" step="1" :aria-describedby="pageLimitError ? 'page-limit-help page-limit-error' : 'page-limit-help'" />
              <div id="page-limit-help" class="form-text">De 1 à 100 résultats.</div>
              <div v-if="pageLimitError" id="page-limit-error" class="small text-danger mt-1" role="alert">{{ pageLimitError }}</div>
            </div>
          </div>
          <div class="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-3 pt-3 border-top">
            <button class="btn btn-link text-secondary" type="button" @click="resetOptions">Réinitialiser</button>
            <button class="btn btn-primary" type="submit">Appliquer les options</button>
          </div>
        </form>

        <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>

        <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite">
          <span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>
          Chargement des produits…
        </div>

        <div v-else-if="!errorMessage && products.length === 0" class="empty-products text-center py-5">
          <div class="empty-products-icon mb-3" aria-hidden="true">□</div>
          <h2 class="h5">Aucun produit trouvé</h2>
          <p class="text-secondary mb-0">Modifiez la recherche ou ajoutez un produit au catalogue.</p>
        </div>

        <template v-else-if="!errorMessage">
          <div class="table-responsive">
            <table class="table align-middle product-table mb-0">
              <caption class="visually-hidden">Liste paginée des produits</caption>
              <thead>
                <tr>
                  <th scope="col">Désignation</th>
                  <th scope="col">Quantité de référence</th>
                  <th scope="col">Prix unitaire</th>
                  <th scope="col">Date de référence</th>
                  <th scope="col">État</th>
                  <th scope="col"><span class="visually-hidden">Détails</span></th>
                </tr>
              </thead>
              <tbody v-for="group in visibleGroups" :key="group.group">
                <tr v-if="groupBy && group.group" class="product-group-row">
                  <th colspan="6" scope="rowgroup">
                    <span>{{ formatGroupLabel(group.group) }}</span>
                    <span class="group-count">{{ group.count }} produit(s)</span>
                  </th>
                </tr>
                <tr v-for="product in group.data" :key="product.idProduct">
                  <th scope="row">
                    <RouterLink class="product-name-link" :to="{ name: 'product-detail', params: { id: product.idProduct } }">
                      {{ product.designation }}
                    </RouterLink>
                    <span class="d-block small text-secondary">{{ product.unit }}</span>
                  </th>
                  <td>{{ formatProductQuantity(product.referenceQuantity) }} {{ product.unit }}</td>
                  <td>{{ formatProductPrice(product.price) }}</td>
                  <td>{{ formatProductDate(product.referenceDate) }}</td>
                  <td><ProductStatusBadge :status="product.status" /></td>
                  <td class="text-end">
                    <RouterLink class="btn btn-sm btn-outline-secondary" :to="{ name: 'product-detail', params: { id: product.idProduct } }" :aria-label="`Voir ${product.designation}`">
                      Voir
                    </RouterLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mt-3 pt-3 border-top">
            <p class="small text-secondary mb-0">{{ pagination.total }} produit(s) · Page {{ pagination.page }} sur {{ Math.max(1, pagination.totalPages) }}</p>
            <nav aria-label="Pagination des produits">
              <ul class="pagination pagination-sm mb-0">
                <li class="page-item" :class="{ disabled: page <= 1 }">
                  <button class="page-link" type="button" :disabled="page <= 1" @click="changePage(page - 1)">Précédent</button>
                </li>
                <li class="page-item" :class="{ disabled: page >= pagination.totalPages }">
                  <button class="page-link" type="button" :disabled="page >= pagination.totalPages" @click="changePage(page + 1)">Suivant</button>
                </li>
              </ul>
            </nav>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ProductStatusBadge from '@/components/products/ProductStatusBadge.vue'
import { productService } from '@/services/products'
import { useAuthStore } from '@/stores/auth'
import { getApiErrorMessage } from '@/utils/api-error'
import { formatProductDate, formatProductPrice, formatProductQuantity } from '@/utils/product-format'
import type { Product, ProductFilters, ProductGroup, ProductGroupField, ProductListResponse, ProductSortField, ProductStatus, SortOrder } from '@/types/product'

const MANAGE_PRODUCTS = 'gérer les produits'
const auth = useAuthStore()
const products = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref('')
const searchInput = ref('')
const appliedSearch = ref('')
const optionsOpen = ref(false)
const filters = ref<ProductFilters>({})
const sortBy = ref<ProductSortField>('designation')
const sortOrder = ref<SortOrder>('asc')
const groupBy = ref<ProductGroupField | ''>('')
const page = ref(1)
const pageLimit = ref(20)
const draftStatusFilter = ref<ProductStatus | ''>('')
const draftAllowIncoming = ref<'' | 'true' | 'false'>('')
const draftAllowOutgoing = ref<'' | 'true' | 'false'>('')
const draftUnitFilter = ref('')
const draftSortBy = ref<ProductSortField>('designation')
const draftSortOrder = ref<SortOrder>('asc')
const draftGroupBy = ref<ProductGroupField | ''>('')
const draftPageLimit = ref(20)
const pageLimitError = ref('')
const pagination = ref<ProductListResponse['pagination']>({ page: 1, limit: 20, total: 0, totalPages: 0 })
const groups = ref<ProductGroup[]>([])
const activeOptionCount = computed(() => [
  filters.value.status !== undefined,
  filters.value.allowIncoming !== undefined,
  filters.value.allowOutgoing !== undefined,
  filters.value.unit !== undefined,
  sortBy.value !== 'designation',
  sortOrder.value !== 'asc',
  groupBy.value !== '',
  pageLimit.value !== 20,
].filter(Boolean).length)
const visibleGroups = computed<ProductGroup[]>(() => {
  if (groupBy.value && groups.value.length) return groups.value
  return [{ group: '', count: products.value.length, data: products.value }]
})

async function loadProducts(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await productService.list({
      page: page.value,
      limit: pageLimit.value,
      ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
      ...(Object.keys(filters.value).length ? { filters: filters.value } : {}),
      sortBy: sortBy.value,
      sortOrder: sortOrder.value,
      ...(groupBy.value ? { groupBy: groupBy.value } : {}),
    })
    products.value = result.data
    groups.value = result.groups ?? []
    pagination.value = result.pagination
  } catch (error: unknown) {
    products.value = []
    groups.value = []
    errorMessage.value = getApiErrorMessage(error, 'Impossible de charger les produits.')
  } finally {
    loading.value = false
  }
}

function applySearch(): void {
  appliedSearch.value = searchInput.value.trim()
  page.value = 1
  void loadProducts()
}

function toggleOptions(): void {
  if (!optionsOpen.value) {
    draftStatusFilter.value = filters.value.status ?? ''
    draftAllowIncoming.value = filters.value.allowIncoming === undefined ? '' : String(filters.value.allowIncoming) as 'true' | 'false'
    draftAllowOutgoing.value = filters.value.allowOutgoing === undefined ? '' : String(filters.value.allowOutgoing) as 'true' | 'false'
    draftUnitFilter.value = filters.value.unit ?? ''
    draftSortBy.value = sortBy.value
    draftSortOrder.value = sortOrder.value
    draftGroupBy.value = groupBy.value
    draftPageLimit.value = pageLimit.value
    pageLimitError.value = ''
  }
  optionsOpen.value = !optionsOpen.value
}

function applyOptions(): void {
  if (!Number.isInteger(draftPageLimit.value) || draftPageLimit.value < 1 || draftPageLimit.value > 100) {
    pageLimitError.value = 'Saisissez un nombre entier entre 1 et 100.'
    return
  }
  const nextFilters: ProductFilters = {}
  if (draftStatusFilter.value) nextFilters.status = draftStatusFilter.value
  if (draftAllowIncoming.value) nextFilters.allowIncoming = draftAllowIncoming.value === 'true'
  if (draftAllowOutgoing.value) nextFilters.allowOutgoing = draftAllowOutgoing.value === 'true'
  if (draftUnitFilter.value.trim()) nextFilters.unit = draftUnitFilter.value.trim()
  filters.value = nextFilters
  sortBy.value = draftSortBy.value
  sortOrder.value = draftSortOrder.value
  groupBy.value = draftGroupBy.value
  pageLimit.value = draftPageLimit.value
  page.value = 1
  optionsOpen.value = false
  pageLimitError.value = ''
  void loadProducts()
}

function resetOptions(): void {
  draftStatusFilter.value = ''
  draftAllowIncoming.value = ''
  draftAllowOutgoing.value = ''
  draftUnitFilter.value = ''
  draftSortBy.value = 'designation'
  draftSortOrder.value = 'asc'
  draftGroupBy.value = ''
  draftPageLimit.value = 20
  pageLimitError.value = ''
  applyOptions()
}

function formatGroupLabel(value: string): string {
  if (groupBy.value === 'status') {
    return ({ ACTIVE: 'Actifs', INACTIVE: 'Inactifs', ARCHIVED: 'Archivés', 'Non renseigné': 'Non renseigné' } as Record<string, string>)[value] ?? value
  }
  if (groupBy.value === 'allowIncoming') return value === 'true' ? 'Réceptions autorisées' : value === 'false' ? 'Réceptions désactivées' : value
  if (groupBy.value === 'allowOutgoing') return value === 'true' ? 'Livraisons autorisées' : value === 'false' ? 'Livraisons désactivées' : value
  return value
}

function changePage(nextPage: number): void {
  if (nextPage < 1 || nextPage > pagination.value.totalPages) return
  page.value = nextPage
  void loadProducts()
}

onMounted(() => void loadProducts())
</script>
