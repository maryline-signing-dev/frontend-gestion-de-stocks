<template>
  <section aria-labelledby="users-title">
    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div><p class="page-kicker mb-1">ADMINISTRATION</p><h1 id="users-title" class="page-title mb-0">Utilisateurs</h1></div>
      <RouterLink class="btn btn-primary" :to="{ name: 'user-create' }">Créer un utilisateur</RouterLink>
    </div>

    <div class="card product-card border-0">
      <div class="card-body p-3 p-lg-4">
        <ConsultationToolbar
          v-model:search="searchInput"
          v-model:expanded="optionsOpen"
          :active-option-count="activeOptionCount"
          options-id="users-consultation-options"
          placeholder="Nom ou adresse email"
          search-label="Rechercher un utilisateur par nom ou adresse email"
          description="Filtrez, triez, regroupez et paginez les utilisateurs."
          @search="applySearch"
          @apply="applyOptions"
          @reset="resetOptions"
        >
          <div class="row g-3 align-items-end">
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-active-filter">État du compte</label>
              <select id="user-active-filter" v-model="draftActive" class="form-select">
                <option value="">Tous</option><option value="true">Actifs</option><option value="false">Désactivés</option>
              </select>
            </div>
            <div v-if="canManageRoles" class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-role-filter">Rôle</label>
              <select id="user-role-filter" v-model="draftRoleId" class="form-select">
                <option value="">Tous les rôles</option>
                <option v-for="role in roles" :key="role.idRole" :value="role.idRole">{{ role.nomRole }}</option>
              </select>
              <div v-if="roleError" class="form-text text-danger">{{ roleError }}</div>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-sort-field">Trier par</label>
              <select id="user-sort-field" v-model="draftSortBy" class="form-select">
                <option value="userName">Nom</option><option value="email">Email</option><option value="idUser">Identifiant</option>
              </select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-sort-order">Ordre</label>
              <select id="user-sort-order" v-model="draftSortOrder" class="form-select"><option value="asc">Croissant</option><option value="desc">Décroissant</option></select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-group">Grouper par</label>
              <select id="user-group" v-model="draftGroupBy" class="form-select"><option value="">Aucun groupement</option><option value="isActive">État du compte</option></select>
            </div>
            <div class="col-12 col-sm-6 col-lg-3">
              <label class="form-label" for="user-limit">Lignes par page</label>
              <input id="user-limit" v-model.number="draftLimit" class="form-control" type="number" min="1" max="100" step="1" :aria-describedby="limitError ? 'user-limit-help user-limit-error' : 'user-limit-help'" />
              <div id="user-limit-help" class="form-text">De 1 à 100 résultats.</div>
              <div v-if="limitError" id="user-limit-error" class="small text-danger mt-1" role="alert">{{ limitError }}</div>
            </div>
          </div>
        </ConsultationToolbar>

        <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
        <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite"><span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>Chargement des utilisateurs…</div>
        <div v-else-if="!errorMessage && users.length === 0" class="empty-products py-5 text-center">
          <h2 class="h5">Aucun utilisateur trouvé</h2><p class="text-secondary mb-0">Modifiez la recherche ou les options de consultation.</p>
        </div>
        <template v-else-if="!errorMessage">
          <div class="table-responsive">
            <table class="table align-middle product-table mb-0">
              <caption class="visually-hidden">Liste paginée des utilisateurs</caption>
              <thead><tr><th scope="col">Nom</th><th scope="col">Adresse email</th><th scope="col">État</th><th scope="col">Créé le</th><th scope="col"><span class="visually-hidden">Détails</span></th></tr></thead>
              <tbody v-for="group in visibleGroups" :key="group.group">
                <tr v-if="groupBy && group.group" class="product-group-row"><th colspan="5" scope="rowgroup"><span>{{ group.group === 'true' ? 'Comptes actifs' : 'Comptes désactivés' }}</span><span class="group-count">{{ group.count }} utilisateur(s)</span></th></tr>
                <tr v-for="user in group.data" :key="user.idUser">
                  <th scope="row"><RouterLink class="product-name-link" :to="{ name: 'user-detail', params: { id: user.idUser } }">{{ user.userName }}</RouterLink></th>
                  <td>{{ user.email }}</td>
                  <td><span class="badge rounded-pill" :class="user.isActive ? 'text-bg-success' : 'text-bg-secondary'">{{ user.isActive ? 'Actif' : 'Désactivé' }}</span></td>
                  <td>{{ formatDate(user.createdAt) }}</td>
                  <td class="text-end"><RouterLink class="btn btn-sm btn-outline-secondary" :to="{ name: 'user-detail', params: { id: user.idUser } }" :aria-label="`Voir ${user.userName}`">Voir</RouterLink></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mt-3 pt-3 border-top">
            <p class="small text-secondary mb-0">{{ pagination.total }} utilisateur(s) · Page {{ pagination.page }} sur {{ Math.max(1, pagination.totalPages) }}</p>
            <nav aria-label="Pagination des utilisateurs"><ul class="pagination pagination-sm mb-0">
              <li class="page-item" :class="{ disabled: page <= 1 }"><button class="page-link" type="button" :disabled="page <= 1" @click="changePage(page - 1)">Précédent</button></li>
              <li class="page-item" :class="{ disabled: page >= pagination.totalPages }"><button class="page-link" type="button" :disabled="page >= pagination.totalPages" @click="changePage(page + 1)">Suivant</button></li>
            </ul></nav>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ConsultationToolbar from '@/components/common/ConsultationToolbar.vue'
import { userService } from '@/services/users'
import { getApiErrorMessage } from '@/utils/api-error'
import { useAuthStore } from '@/stores/auth'
import type { ConsultationGroup } from '@/types/consultation'
import type { Role, UserListResponse, UserRecord } from '@/types/administration'

type BooleanFilter = '' | 'true' | 'false'
type SortField = 'userName' | 'email' | 'idUser'

const auth = useAuthStore()
const canManageRoles = auth.hasPermission('gérer les rôles')
const users = ref<UserRecord[]>([])
const groups = ref<ConsultationGroup<UserRecord>[]>([])
const roles = ref<Role[]>([])
const loading = ref(true)
const errorMessage = ref('')
const roleError = ref('')
const searchInput = ref('')
const appliedSearch = ref('')
const optionsOpen = ref(false)
const activeFilter = ref<boolean | undefined>()
const roleFilter = ref('')
const sortBy = ref<SortField>('userName')
const sortOrder = ref<'asc' | 'desc'>('asc')
const groupBy = ref<'' | 'isActive'>('')
const page = ref(1)
const limit = ref(20)
const draftActive = ref<BooleanFilter>('')
const draftRoleId = ref('')
const draftSortBy = ref<SortField>('userName')
const draftSortOrder = ref<'asc' | 'desc'>('asc')
const draftGroupBy = ref<'' | 'isActive'>('')
const draftLimit = ref(20)
const limitError = ref('')
const pagination = ref<UserListResponse['pagination']>({ page: 1, limit: 20, total: 0, totalPages: 0 })
const activeOptionCount = computed(() => [activeFilter.value !== undefined, roleFilter.value !== '', sortBy.value !== 'userName', sortOrder.value !== 'asc', groupBy.value !== '', limit.value !== 20].filter(Boolean).length)
const visibleGroups = computed<ConsultationGroup<UserRecord>[]>(() => groupBy.value && groups.value.length ? groups.value : [{ group: '', count: users.value.length, data: users.value }])

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('fr-CM', { dateStyle: 'medium' }).format(date)
}

async function loadUsers(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const result = await userService.list({
      page: page.value, limit: limit.value,
      ...(appliedSearch.value ? { search: appliedSearch.value } : {}),
      ...(activeFilter.value === undefined && !roleFilter.value ? {} : { filters: { ...(activeFilter.value === undefined ? {} : { isActive: activeFilter.value }), ...(roleFilter.value ? { roleId: roleFilter.value } : {}) } }),
      sortBy: sortBy.value, sortOrder: sortOrder.value,
      ...(groupBy.value ? { groupBy: groupBy.value } : {}),
    })
    users.value = result.data
    groups.value = result.groups ?? []
    pagination.value = result.pagination
  } catch (error: unknown) {
    users.value = []
    groups.value = []
    errorMessage.value = getApiErrorMessage(error, 'Impossible de charger les utilisateurs.')
  } finally { loading.value = false }
}

async function loadRoles(): Promise<void> {
  if (!canManageRoles) return
  try {
    roles.value = (await userService.availableRoles({ page: 1, limit: 100, sortBy: 'nomRole', sortOrder: 'asc' })).data
  } catch (error: unknown) { roleError.value = getApiErrorMessage(error, 'Impossible de charger les rôles.') }
}

function applySearch(): void { appliedSearch.value = searchInput.value.trim(); page.value = 1; void loadUsers() }

watch(optionsOpen, (isOpen) => {
  if (!isOpen) return
  draftActive.value = activeFilter.value === undefined ? '' : String(activeFilter.value) as 'true' | 'false'
  draftRoleId.value = roleFilter.value
  draftSortBy.value = sortBy.value
  draftSortOrder.value = sortOrder.value
  draftGroupBy.value = groupBy.value
  draftLimit.value = limit.value
  limitError.value = ''
})

function applyOptions(): void {
  if (!Number.isInteger(draftLimit.value) || draftLimit.value < 1 || draftLimit.value > 100) { limitError.value = 'Saisissez un nombre entier entre 1 et 100.'; return }
  activeFilter.value = draftActive.value === '' ? undefined : draftActive.value === 'true'
  roleFilter.value = draftRoleId.value
  sortBy.value = draftSortBy.value
  sortOrder.value = draftSortOrder.value
  groupBy.value = draftGroupBy.value
  limit.value = draftLimit.value
  page.value = 1
  limitError.value = ''
  optionsOpen.value = false
  void loadUsers()
}

function resetOptions(): void {
  draftActive.value = ''
  draftRoleId.value = ''
  draftSortBy.value = 'userName'
  draftSortOrder.value = 'asc'
  draftGroupBy.value = ''
  draftLimit.value = 20
  applyOptions()
}

function changePage(nextPage: number): void { if (nextPage < 1 || nextPage > pagination.value.totalPages) return; page.value = nextPage; void loadUsers() }

onMounted(() => { void loadUsers(); void loadRoles() })
</script>
