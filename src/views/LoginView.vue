<template>
  <main class="login-page min-vh-100 d-flex align-items-center justify-content-center p-3 p-lg-5">
    <section class="login-card" aria-labelledby="login-title">
      <div class="login-panel">
        <RouterLink class="brand text-decoration-none" to="/login" aria-label="SPADS">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="brand-name">SPADS</span>
        </RouterLink>
        <h1 id="login-title">Connexion</h1>
        <p class="login-description">Accédez à votre espace de gestion de stock.</p>

        <div v-if="errorMessage" class="alert alert-danger" role="alert" aria-live="polite">{{ errorMessage }}</div>

        <form class="login-form" novalidate @submit.prevent="submitLogin">
          <div class="field-group">
            <label class="form-label" for="email">Adresse email</label>
            <input
              id="email"
              v-model.trim="email"
              class="form-control form-control-lg"
              :class="{ 'is-invalid': emailError }"
              type="email"
              name="email"
              inputmode="email"
              autocapitalize="none"
              autocomplete="username"
              required
              autofocus
              :aria-invalid="Boolean(emailError)"
              aria-describedby="email-error"
            />
            <div v-if="emailError" id="email-error" class="invalid-feedback">{{ emailError }}</div>
          </div>

          <div class="field-group">
            <label class="form-label" for="password">Mot de passe</label>
            <input
              id="password"
              v-model="password"
              class="form-control form-control-lg"
              :class="{ 'is-invalid': passwordError }"
              type="password"
              name="password"
              autocomplete="current-password"
              required
              :aria-invalid="Boolean(passwordError)"
              aria-describedby="password-error"
            />
            <div v-if="passwordError" id="password-error" class="invalid-feedback">{{ passwordError }}</div>
          </div>

          <button class="btn btn-primary btn-lg w-100 login-submit" type="submit" :disabled="auth.loading">
            <span v-if="auth.loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            {{ auth.loading ? 'Connexion en cours…' : 'Se connecter' }}
          </button>
        </form>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getApiErrorMessage } from '@/utils/api-error'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const emailError = ref('')
const passwordError = ref('')
const errorMessage = ref('')

onMounted(() => {
  if (route.query.reason === 'expired') {
    errorMessage.value = 'Votre session a expiré. Veuillez vous reconnecter.'
  } else if (route.query.reason === 'logout-failed') {
    errorMessage.value = 'La session locale a été fermée, mais le Backend n’a pas confirmé sa révocation.'
  } else if (auth.restoreError) {
    errorMessage.value = auth.restoreError
  }
})

function validate(): boolean {
  emailError.value = ''
  passwordError.value = ''

  if (!email.value) emailError.value = 'L’adresse email est obligatoire.'
  if (!password.value) passwordError.value = 'Le mot de passe est obligatoire.'

  return !emailError.value && !passwordError.value
}

async function submitLogin(): Promise<void> {
  errorMessage.value = ''
  if (!validate()) return

  try {
    await auth.login({ email: email.value, password: password.value })
    const redirect = route.query.redirect
    const target = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      ? redirect
      : '/'
    await router.replace(target)
  } catch (error: unknown) {
    errorMessage.value = getApiErrorMessage(error, 'La connexion a échoué. Réessayez.')
  }
}
</script>
