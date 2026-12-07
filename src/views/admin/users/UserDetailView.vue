<template>
  <section aria-labelledby="user-title">
    <RouterLink class="back-link" :to="{ name: 'users' }">← Retour aux utilisateurs</RouterLink>
    <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite"><span class="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true"></span>Chargement…</div>
    <div v-else-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
    <template v-else-if="user">
      <div class="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-3 mb-4">
        <div><p class="page-kicker mb-1">COMPTE UTILISATEUR</p><h1 id="user-title" class="page-title mb-2">{{ user.userName }}</h1><span class="badge rounded-pill" :class="user.isActive ? 'text-bg-success' : 'text-bg-secondary'">{{ user.isActive ? 'Actif' : 'Désactivé' }}</span></div>
        <div class="d-flex gap-2"><RouterLink class="btn btn-outline-primary" :to="{ name: 'user-edit', params: { id: user.idUser } }">Modifier</RouterLink><button class="btn" :class="user.isActive ? 'btn-outline-danger' : 'btn-outline-success'" type="button" :disabled="working" @click="changeActive">{{ user.isActive ? 'Désactiver' : 'Réactiver' }}</button></div>
      </div>
      <div v-if="actionMessage" class="alert alert-success" role="status">{{ actionMessage }}</div>
      <div v-if="actionError" class="alert alert-danger" role="alert">{{ actionError }}</div>

      <div class="card product-card border-0 mb-4"><div class="card-body p-3 p-lg-4">
        <h2 class="h5 mb-4">Informations du compte</h2>
        <dl class="row product-details mb-0"><dt class="col-sm-4">Adresse email</dt><dd class="col-sm-8">{{ user.email }}</dd><dt class="col-sm-4">Créé le</dt><dd class="col-sm-8">{{ formatDate(user.createdAt) }}</dd><dt class="col-sm-4">Dernière mise à jour</dt><dd class="col-sm-8">{{ formatDate(user.updatedAt) }}</dd></dl>
      </div></div>

      <div class="card product-card border-0 mb-4"><div class="card-body p-3 p-lg-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3"><div><h2 class="h5 mb-1">Rôles attribués</h2><p class="small text-secondary mb-0">Les permissions d’un rôle inactif ne sont pas appliquées.</p></div></div>
        <div v-if="!user.userRoles.length" class="text-secondary">Aucun rôle n’est attribué.</div>
        <ul v-else class="list-group list-group-flush mb-3">
          <li v-for="assignment in user.userRoles" :key="assignment.roleId" class="list-group-item px-0 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span><strong>{{ assignment.role.nomRole }}</strong><span class="badge rounded-pill ms-2" :class="assignment.role.isActive ? 'text-bg-success' : 'text-bg-secondary'">{{ assignment.role.isActive ? 'Actif' : 'Inactif' }}</span></span>
            <button class="btn btn-sm btn-outline-danger" type="button" :disabled="working || user.userRoles.length <= 1" :aria-label="`Retirer le rôle ${assignment.role.nomRole}`" @click="removeRole(assignment.roleId)">Retirer</button>
          </li>
        </ul>
        <form v-if="canManageRoles && availableRoles.length" class="row g-2 align-items-end" @submit.prevent="assignRole">
          <div class="col-12 col-md"><label class="form-label" for="assign-role">Ajouter un rôle actif</label><select id="assign-role" v-model="selectedRoleId" class="form-select" required><option value="" disabled>Choisir un rôle</option><option v-for="role in availableRoles" :key="role.idRole" :value="role.idRole">{{ role.nomRole }}{{ role.isUnique ? ' — attribution unique' : '' }}</option></select></div>
          <div class="col-12 col-md-auto"><button class="btn btn-outline-primary" type="submit" :disabled="working || !selectedRoleId">Attribuer le rôle</button></div>
        </form>
        <div v-if="roleError" class="small text-danger mt-2" role="alert">{{ roleError }}</div>
      </div></div>

      <div class="card product-card border-0"><div class="card-body p-3 p-lg-4">
        <div class="mb-3"><h2 class="h5 mb-1">Permissions directes</h2><p class="small text-secondary mb-0">Elles s’ajoutent aux permissions effectives des rôles.</p></div>
        <div v-if="!user.userPermissions.length" class="text-secondary mb-3">Aucune permission directe n’est attribuée.</div>
        <ul v-else class="list-group list-group-flush mb-3">
          <li v-for="assignment in user.userPermissions" :key="assignment.permissionId" class="list-group-item px-0 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span><strong>{{ assignment.permission.libelle }}</strong><span v-if="assignment.permission.descriptionPerm" class="d-block small text-secondary">{{ assignment.permission.descriptionPerm }}</span></span>
            <button class="btn btn-sm btn-outline-danger" type="button" :disabled="working" :aria-label="`Retirer la permission ${assignment.permission.libelle}`" @click="removePermission(assignment.permissionId)">Retirer</button>
          </li>
        </ul>
        <form v-if="canManagePermissions && availablePermissions.length" class="row g-2 align-items-end" @submit.prevent="assignPermission">
          <div class="col-12 col-md"><label class="form-label" for="assign-permission">Ajouter une permission directe</label><select id="assign-permission" v-model="selectedPermissionId" class="form-select" required><option value="" disabled>Choisir une permission</option><option v-for="permission in availablePermissions" :key="permission.idPerm" :value="permission.idPerm">{{ permission.libelle }}</option></select></div>
          <div class="col-12 col-md-auto"><button class="btn btn-outline-primary" type="submit" :disabled="working || !selectedPermissionId">Attribuer la permission</button></div>
        </form>
        <div v-if="permissionError" class="small text-danger mt-2" role="alert">{{ permissionError }}</div>
      </div></div>
      <div v-if="working" class="small text-secondary mt-3" role="status" aria-live="polite"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Enregistrement…</div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { userService } from '@/services/users'
import { getApiErrorMessage } from '@/utils/api-error'
import { useAuthStore } from '@/stores/auth'
import type { Permission, Role, UserDetail } from '@/types/administration'

const route = useRoute()
const auth = useAuthStore()
const canManageRoles = auth.hasPermission('gérer les rôles')
const canManagePermissions = auth.hasPermission('gérer les permissions')
const user = ref<UserDetail | null>(null)
const loading = ref(true)
const working = ref(false)
const errorMessage = ref('')
const actionError = ref('')
const actionMessage = ref('')
const roleError = ref('')
const permissionError = ref('')
const roles = ref<Role[]>([])
const permissions = ref<Permission[]>([])
const selectedRoleId = ref('')
const selectedPermissionId = ref('')
const assignedRoleIds = computed(() => new Set(user.value?.userRoles.map((item) => item.roleId) ?? []))
const assignedPermissionIds = computed(() => new Set(user.value?.userPermissions.map((item) => item.permissionId) ?? []))
const availableRoles = computed(() => roles.value.filter((role) => role.isActive && !assignedRoleIds.value.has(role.idRole)))
const availablePermissions = computed(() => permissions.value.filter((permission) => !assignedPermissionIds.value.has(permission.idPerm)))

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('fr-CM', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

async function loadUser(): Promise<void> {
  try { user.value = await userService.get(String(route.params.id)) }
  catch (error: unknown) { errorMessage.value = getApiErrorMessage(error, 'Impossible de charger cet utilisateur.') }
  finally { loading.value = false }
}

async function loadRoleOptions(): Promise<void> {
  if (!canManageRoles) return
  try { roles.value = (await userService.availableRoles({ page: 1, limit: 100, sortBy: 'nomRole', sortOrder: 'asc' })).data }
  catch (error: unknown) { roleError.value = getApiErrorMessage(error, 'Impossible de charger les rôles disponibles.') }
}

async function loadPermissionOptions(): Promise<void> {
  if (!canManagePermissions) return
  try { permissions.value = (await userService.availablePermissions({ page: 1, limit: 100, sortBy: 'libelle', sortOrder: 'asc' })).data }
  catch (error: unknown) { permissionError.value = getApiErrorMessage(error, 'Impossible de charger les permissions disponibles.') }
}

async function refreshAfter(action: () => Promise<unknown>, success: string): Promise<void> {
  if (!user.value) return
  working.value = true
  actionError.value = ''
  actionMessage.value = ''
  roleError.value = ''
  permissionError.value = ''
  try { await action(); actionMessage.value = success; await loadUser(); await Promise.all([loadRoleOptions(), loadPermissionOptions()]) }
  catch (error: unknown) { actionError.value = getApiErrorMessage(error, 'Impossible d’appliquer cette modification.') }
  finally { working.value = false }
}

async function changeActive(): Promise<void> {
  if (!user.value) return
  const activate = !user.value.isActive
  if (!window.confirm(`${activate ? 'Réactiver' : 'Désactiver'} le compte de ${user.value.userName} ?${activate ? '' : ' Les sessions actives seront révoquées.'}`)) return
  await refreshAfter(() => userService.setActive(user.value!.idUser, activate), activate ? 'Le compte a été réactivé.' : 'Le compte a été désactivé.')
}

async function assignRole(): Promise<void> {
  if (!user.value || !selectedRoleId.value) return
  const roleId = selectedRoleId.value
  await refreshAfter(() => userService.assignRole(user.value!.idUser, roleId), 'Le rôle a été attribué.')
  selectedRoleId.value = ''
}

async function removeRole(roleId: string): Promise<void> {
  if (!user.value || user.value.userRoles.length <= 1) return
  const role = user.value.userRoles.find((item) => item.roleId === roleId)?.role.nomRole ?? 'ce rôle'
  if (!window.confirm(`Retirer « ${role} » de ${user.value.userName} ?`)) return
  await refreshAfter(() => userService.removeRole(user.value!.idUser, roleId), 'Le rôle a été retiré.')
}

async function assignPermission(): Promise<void> {
  if (!user.value || !selectedPermissionId.value) return
  const permissionId = selectedPermissionId.value
  await refreshAfter(() => userService.assignPermission(user.value!.idUser, permissionId), 'La permission directe a été attribuée.')
  selectedPermissionId.value = ''
}

async function removePermission(permissionId: string): Promise<void> {
  if (!user.value) return
  const label = user.value.userPermissions.find((item) => item.permissionId === permissionId)?.permission.libelle ?? 'cette permission'
  if (!window.confirm(`Retirer la permission directe « ${label} » ?`)) return
  await refreshAfter(() => userService.removePermission(user.value!.idUser, permissionId), 'La permission directe a été retirée.')
}

onMounted(() => { void loadUser(); void loadRoleOptions(); void loadPermissionOptions() })
</script>
