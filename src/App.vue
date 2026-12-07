<template>
  <RouterView />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function redirectAfterExpiry(): void {
  void router.replace({ name: 'login', query: { reason: 'expired' } })
}

onMounted(() => window.addEventListener('spads:session-expired', redirectAfterExpiry))
onUnmounted(() => window.removeEventListener('spads:session-expired', redirectAfterExpiry))
</script>
