<template>
  <section class="product-form-page" aria-labelledby="form-title">
    <RouterLink class="back-link" :to="backLocation">{{ isEdit ? '← Retour au produit' : canConsultProducts ? '← Retour au catalogue' : '← Retour à l’accueil' }}</RouterLink>

    <div v-if="loadingProduct" class="py-5 text-center" role="status" aria-live="polite">
      <span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>
      Chargement du produit…
    </div>

    <template v-else>
      <div class="mb-4">
        <p class="page-kicker mb-1">CATALOGUE</p>
        <h1 id="form-title" class="page-title">{{ isEdit ? 'Modifier un produit' : 'Ajouter un produit' }}</h1>
      </div>

      <div class="card product-card border-0">
        <div class="card-body p-3 p-lg-4">
          <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
          <div v-if="similarProduct" class="alert alert-warning" role="alert">
            <p class="mb-2">Une désignation similaire existe déjà : <strong>{{ similarProduct.designation }}</strong>.</p>
            <button class="btn btn-sm btn-warning" type="button" :disabled="saving" @click="submit(true)">
              Confirmer que les produits sont distincts
            </button>
          </div>

          <div v-if="!formAvailable" class="d-flex flex-wrap gap-2">
            <RouterLink class="btn btn-outline-secondary" :to="backLocation">{{ isEdit ? 'Voir le produit' : 'Retour au catalogue' }}</RouterLink>
          </div>

          <form v-else novalidate @submit.prevent="submit(false)">
            <div class="row g-3">
              <div class="col-12 col-md-8">
                <label class="form-label" for="designation">Désignation <span class="text-danger" aria-hidden="true">*</span></label>
                <input id="designation" v-model.trim="form.designation" class="form-control" :class="{ 'is-invalid': fieldErrors.designation }" maxlength="180" required :aria-invalid="Boolean(fieldErrors.designation)" aria-describedby="designation-error" />
                <div v-if="fieldErrors.designation" id="designation-error" class="invalid-feedback">{{ fieldErrors.designation }}</div>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label" for="unit">Unité <span class="text-danger" aria-hidden="true">*</span></label>
                <input id="unit" v-model.trim="form.unit" class="form-control" :class="{ 'is-invalid': fieldErrors.unit }" maxlength="40" required :aria-invalid="Boolean(fieldErrors.unit)" aria-describedby="unit-error" />
                <div v-if="fieldErrors.unit" id="unit-error" class="invalid-feedback">{{ fieldErrors.unit }}</div>
              </div>
              <div class="col-12">
                <label class="form-label" for="description">Description <span class="text-secondary fw-normal">(facultatif)</span></label>
                <textarea id="description" v-model.trim="form.description" class="form-control" :class="{ 'is-invalid': fieldErrors.description }" rows="3" maxlength="5000" :aria-invalid="Boolean(fieldErrors.description)" aria-describedby="description-help description-error"></textarea>
                <div id="description-help" class="form-text">5000 caractères maximum.</div>
                <div v-if="fieldErrors.description" id="description-error" class="invalid-feedback">{{ fieldErrors.description }}</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="reference-quantity">Quantité de référence <span class="text-danger" aria-hidden="true">*</span></label>
                <input id="reference-quantity" v-model="form.referenceQuantity" class="form-control" :class="{ 'is-invalid': fieldErrors.referenceQuantity }" type="number" min="0" max="999999999.999" step="any" required :aria-invalid="Boolean(fieldErrors.referenceQuantity)" aria-describedby="quantity-help quantity-error" />
                <div id="quantity-help" class="form-text">Valeur positive ou nulle.</div>
                <div v-if="fieldErrors.referenceQuantity" id="quantity-error" class="invalid-feedback">{{ fieldErrors.referenceQuantity }}</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="reference-date">Date de référence <span class="text-danger" aria-hidden="true">*</span></label>
                <input id="reference-date" v-model="form.referenceDate" class="form-control" :class="{ 'is-invalid': fieldErrors.referenceDate }" type="date" required :aria-invalid="Boolean(fieldErrors.referenceDate)" aria-describedby="date-error" />
                <div v-if="fieldErrors.referenceDate" id="date-error" class="invalid-feedback">{{ fieldErrors.referenceDate }}</div>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label" for="price">Prix unitaire <span class="text-secondary fw-normal">(facultatif, FCFA)</span></label>
                <input id="price" v-model="form.price" class="form-control" :class="{ 'is-invalid': fieldErrors.price }" type="number" min="0" max="999999999999.99" step="any" :aria-invalid="Boolean(fieldErrors.price)" aria-describedby="price-help price-error" />
                <div v-if="isEdit" id="price-help" class="form-text">Un prix existant ne peut pas être supprimé par l’API.</div>
                <div v-if="fieldErrors.price" id="price-error" class="invalid-feedback">{{ fieldErrors.price }}</div>
              </div>
              <div class="col-12 col-md-6 d-flex flex-column justify-content-center gap-2">
                <div class="form-check">
                  <input id="allow-incoming" v-model="form.allowIncoming" class="form-check-input" type="checkbox" />
                  <label class="form-check-label" for="allow-incoming">Autoriser les réceptions</label>
                </div>
                <div class="form-check">
                  <input id="allow-outgoing" v-model="form.allowOutgoing" class="form-check-input" type="checkbox" />
                  <label class="form-check-label" for="allow-outgoing">Autoriser les livraisons</label>
                </div>
              </div>
            </div>

            <div class="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-4 pt-3 border-top">
              <RouterLink class="btn btn-outline-secondary" :to="backLocation">Annuler</RouterLink>
              <button class="btn btn-primary" type="submit" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                {{ saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Créer le produit' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { SimilarProductError, productService } from '@/services/products'
import { useAuthStore } from '@/stores/auth'
import { getApiErrorMessage } from '@/utils/api-error'
import type { Product, ProductInput, SimilarProduct } from '@/types/product'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const canConsultProducts = computed(() => auth.hasPermission('consulter les produits'))
const productId = computed(() => typeof route.params.id === 'string' ? route.params.id : null)
const isEdit = computed(() => productId.value !== null)
const backLocation = computed(() => isEdit.value && productId.value
  ? { name: 'product-detail', params: { id: productId.value } }
  : canConsultProducts.value ? { name: 'products' } : { name: 'home' })
const loadingProduct = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const similarProduct = ref<SimilarProduct | null>(null)
const fieldErrors = reactive<Record<string, string>>({})
const existingPrice = ref<number | string | null>(null)
const formAvailable = ref(true)

function todayLocal(): string {
  const today = new Date()
  const local = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

const form = reactive({
  designation: '',
  description: '',
  unit: '',
  referenceQuantity: '0',
  referenceDate: todayLocal(),
  price: '',
  allowIncoming: true,
  allowOutgoing: true,
})

function setForm(product: Product): void {
  form.designation = product.designation
  form.description = product.description ?? ''
  form.unit = product.unit
  form.referenceQuantity = String(product.referenceQuantity)
  form.referenceDate = new Date(product.referenceDate).toISOString().slice(0, 10)
  form.price = product.price === null ? '' : String(product.price)
  form.allowIncoming = product.allowIncoming
  form.allowOutgoing = product.allowOutgoing
}

function validate(): boolean {
  for (const key of Object.keys(fieldErrors)) delete fieldErrors[key]
  const referenceQuantity = String(form.referenceQuantity).trim()
  const priceValue = String(form.price).trim()
  if (!form.designation) fieldErrors.designation = 'La désignation est obligatoire.'
  else if (form.designation.length > 180) fieldErrors.designation = '180 caractères maximum.'
  if (!form.unit) fieldErrors.unit = 'L’unité est obligatoire.'
  else if (form.unit.length > 40) fieldErrors.unit = '40 caractères maximum.'
  if (form.description.length > 5000) fieldErrors.description = '5000 caractères maximum.'

  const quantity = Number(form.referenceQuantity)
  if (referenceQuantity === '' || !Number.isFinite(quantity) || quantity < 0 || quantity > 999999999.999) {
    fieldErrors.referenceQuantity = 'Saisissez une quantité comprise entre 0 et 999999999.999.'
  }
  if (!form.referenceDate || Number.isNaN(new Date(form.referenceDate).getTime())) {
    fieldErrors.referenceDate = 'La date de référence est obligatoire.'
  }
  if (priceValue === '') {
    if (isEdit.value && existingPrice.value !== null) {
      fieldErrors.price = 'La suppression du prix existant n’est pas prise en charge.'
    }
  } else {
    const price = Number(form.price)
    if (!Number.isFinite(price) || price < 0 || price > 999999999999.99) fieldErrors.price = 'Saisissez un prix valide et positif ou nul.'
  }
  return Object.keys(fieldErrors).length === 0
}

function toPayload(confirmSimilarDesignation: boolean): ProductInput {
  const payload: ProductInput = {
    designation: form.designation,
    unit: form.unit,
    referenceQuantity: Number(form.referenceQuantity),
    referenceDate: new Date(form.referenceDate).toISOString(),
    allowIncoming: form.allowIncoming,
    allowOutgoing: form.allowOutgoing,
    confirmSimilarDesignation,
  }
  payload.description = form.description
  if (String(form.price).trim() !== '') payload.price = Number(form.price)
  return payload
}

async function loadProduct(): Promise<void> {
  if (!productId.value) return
  loadingProduct.value = true
  try {
    const product = await productService.get(productId.value)
    if (product.status === 'ARCHIVED') {
      errorMessage.value = 'Un produit archivé ne peut pas être modifié.'
      formAvailable.value = false
      return
    }
    existingPrice.value = product.price
    setForm(product)
  } catch (error: unknown) {
    errorMessage.value = getApiErrorMessage(error, 'Impossible de charger le produit.')
    formAvailable.value = false
  } finally {
    loadingProduct.value = false
  }
}

async function submit(confirmSimilarDesignation: boolean): Promise<void> {
  errorMessage.value = ''
  if (!validate()) {
    errorMessage.value = `Corrige les champs signalés : ${Object.values(fieldErrors).join(' ')}`
    return
  }
  saving.value = true
  similarProduct.value = null
  try {
    const payload = toPayload(confirmSimilarDesignation)
    const product = productId.value
      ? await productService.update(productId.value, payload)
      : await productService.create(payload)
    if (auth.hasPermission('consulter les produits')) {
      await router.replace({ name: 'product-detail', params: { id: product.idProduct } })
    } else {
      await router.replace({ name: 'home', query: { created: 'true' } })
    }
  } catch (error: unknown) {
    if (error instanceof SimilarProductError) similarProduct.value = error.similar
    else errorMessage.value = getApiErrorMessage(error, 'Impossible d’enregistrer le produit.')
  } finally {
    saving.value = false
  }
}

onMounted(() => void loadProduct())
</script>
