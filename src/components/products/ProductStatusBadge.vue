<script setup lang="ts">
import { computed } from 'vue'
import type { ProductStatus } from '@/types/product'

const props = defineProps<{ status: ProductStatus }>()

const statusLabel = computed(() => ({ ACTIVE: 'Actif', INACTIVE: 'Inactif', ARCHIVED: 'Archivé' })[props.status])
const statusClass = computed(() => ({ ACTIVE: 'text-bg-success', INACTIVE: 'text-bg-secondary', ARCHIVED: 'text-bg-dark' })[props.status])
</script>

<template>
  <span class="badge rounded-pill" :class="statusClass">{{ statusLabel }}</span>
</template>
