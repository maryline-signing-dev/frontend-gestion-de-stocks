<template>
  <section class="home-content" aria-labelledby="home-title">
    <p class="home-kicker">ESPACE DE TRAVAIL</p>
    <h1 id="home-title">Bienvenue, {{ auth.user?.userName }}</h1>
    <p class="home-description">Votre espace est prêt. Les modules de gestion seront accessibles ici au fur et à mesure de leur mise en service.</p>
    <div class="empty-state" aria-hidden="true">
      <div class="empty-state-icon"><i></i><i></i><i></i></div>
    </div>
    <p class="empty-state-copy">Aucune fonctionnalité n’est encore disponible.</p>
  </section>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>
