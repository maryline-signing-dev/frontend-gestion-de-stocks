<template>
  <section class="product-form-page" aria-labelledby="user-form-title">
    <RouterLink class="back-link" :to="backLocation">← {{ isEdit ? 'Retour à l’utilisateur' : 'Retour aux utilisateurs' }}</RouterLink>
    <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite"><span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>Chargement…</div>
    <template v-else>
      <div class="mb-4"><p class="page-kicker mb-1">ADMINISTRATION</p><h1 id="user-form-title" class="page-title">{{ isEdit ? 'Modifier un utilisateur' : 'Créer un utilisateur' }}</h1></div>
      <div class="card product-card border-0"><div class="card-body p-3 p-lg-4">
        <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
        <form v-if="formAvailable" novalidate @submit.prevent="submit">
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <label class="form-label" for="user-name">Nom complet <span class="text-danger" aria-hidden="true">*</span></label>
              <input id="user-name" v-model.trim="form.userName" class="form-control" :class="{ 'is-invalid': errors.userName }" required :aria-invalid="Boolean(errors.userName)" aria-describedby="user-name-error" />
              <div v-if="errors.userName" id="user-name-error" class="invalid-feedback">{{ errors.userName }}</div>
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label" for="user-email">Adresse email <span class="text-danger" aria-hidden="true">*</span></label>
              <input id="user-email" v-model.trim="form.email" class="form-control" :class="{ 'is-invalid': errors.email }" type="email" inputmode="email" autocapitalize="none" autocomplete="email" required :aria-invalid="Boolean(errors.email)" aria-describedby="user-email-error" />
              <div v-if="errors.email" id="user-email-error" class="invalid-feedback">{{ errors.email }}</div>
            </div>
            <div v-if="!isEdit" class="col-12">
              <label class="form-label" for="user-password">Mot de passe temporaire <span class="text-danger" aria-hidden="true">*</span></label>
              <input id="user-password" v-model="form.password" class="form-control" :class="{ 'is-invalid': errors.password }" type="password" autocomplete="new-password" required aria-describedby="password-requirements password-error" />
              <div id="password-requirements" class="form-text">8 caractères minimum, une majuscule, un chiffre et un caractère spécial.</div>
              <div v-if="errors.password" id="password-error" class="invalid-feedback">{{ errors.password }}</div>
            </div>
            <div v-if="!isEdit && canManageRoles" class="col-12">
              <label class="form-label" for="initial-role">Rôle initial <span class="text-secondary fw-normal">(facultatif)</span></label>
              <select id="initial-role" v-model="form.roleId" class="form-select">
                <option value="">Rôle par défaut (visiteur)</option>
                <option v-for="role in activeRoles" :key="role.idRole" :value="role.idRole">{{ role.nomRole }}</option>
              </select>
              <div v-if="rolesError" class="form-text text-danger">{{ rolesError }}</div>
              <div v-else class="form-text">Un rôle actif sera attribué à la création.</div>
            </div>
          </div>
          <div class="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-4 pt-3 border-top">
            <RouterLink class="btn btn-outline-secondary" :to="backLocation">Annuler</RouterLink>
            <button class="btn btn-primary" type="submit" :disabled="saving"><span v-if="saving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>{{ saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Créer l’utilisateur' }}</button>
          </div>
        </form>
      </div></div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { userService } from '@/services/users'
import { useAuthStore } from '@/stores/auth'
import { getApiErrorMessage } from '@/utils/api-error'
import type { Role } from '@/types/administration'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const canManageRoles = auth.hasPermission('gérer les rôles')
const userId = computed(() => typeof route.params.id === 'string' ? route.params.id : null)
const isEdit = computed(() => userId.value !== null)
const backLocation = computed(() => isEdit.value && userId.value ? { name: 'user-detail', params: { id: userId.value } } : { name: 'users' })
const loading = ref(false)
const saving = ref(false)
const formAvailable = ref(true)
const errorMessage = ref('')
const rolesError = ref('')
const roles = ref<Role[]>([])
const errors = reactive<Record<string, string>>({})
const form = reactive({ userName: '', email: '', password: '', roleId: '' })
const activeRoles = computed(() => roles.value.filter((role) => role.isActive))

function validate(): boolean {
  for (const key of Object.keys(errors)) delete errors[key]
  if (form.userName.trim().length < 2) errors.userName = 'Le nom doit contenir au moins 2 caractères.'
  if (!form.email.trim()) errors.email = 'L’adresse email est obligatoire.'
  if (!isEdit.value) {
    if (form.password.length < 8) errors.password = 'Le mot de passe doit contenir au moins 8 caractères.'
    else if (!/[A-Z]/.test(form.password)) errors.password = 'Ajoutez au moins une majuscule.'
    else if (!/[0-9]/.test(form.password)) errors.password = 'Ajoutez au moins un chiffre.'
    else if (!/[^A-Za-z0-9]/.test(form.password)) errors.password = 'Ajoutez au moins un caractère spécial.'
  }
  return Object.keys(errors).length === 0
}

async function loadExistingUser(): Promise<void> {
  if (!userId.value) return
  loading.value = true
  try {
    const user = await userService.get(userId.value)
    form.userName = user.userName
    form.email = user.email
  } catch (error: unknown) {
    errorMessage.value = getApiErrorMessage(error, 'Impossible de charger l’utilisateur.')
    formAvailable.value = false
  } finally { loading.value = false }
}

async function loadRoles(): Promise<void> {
  if (isEdit.value || !canManageRoles) return
  try {
    roles.value = (await userService.availableRoles({ page: 1, limit: 100, sortBy: 'nomRole', sortOrder: 'asc' })).data
  } catch (error: unknown) { rolesError.value = getApiErrorMessage(error, 'Impossible de charger les rôles.') }
}

async function submit(): Promise<void> {
  errorMessage.value = ''
  if (!validate()) return
  saving.value = true
  try {
    const user = isEdit.value && userId.value
      ? await userService.update(userId.value, { userName: form.userName, email: form.email })
      : await userService.create({ userName: form.userName, email: form.email, password: form.password, ...(form.roleId ? { roleId: form.roleId } : {}) })
    await router.replace({ name: 'user-detail', params: { id: user.idUser } })
  } catch (error: unknown) { errorMessage.value = getApiErrorMessage(error, 'Impossible d’enregistrer l’utilisateur.') }
  finally { saving.value = false }
}

onMounted(() => { void loadExistingUser(); void loadRoles() })
</script>
