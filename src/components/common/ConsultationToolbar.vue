<template>
  <div>
    <div class="consultation-toolbar mb-3">
      <form class="product-search" role="search" @submit.prevent="emit('search')">
        <label class="visually-hidden" :for="`${optionsId}-search`">{{ searchLabel }}</label>
        <div class="input-group">
          <span class="input-group-text search-input-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
          </span>
          <input
            :id="`${optionsId}-search`"
            :value="search"
            class="form-control"
            type="search"
            :placeholder="placeholder"
            @input="emit('update:search', ($event.target as HTMLInputElement).value)"
          />
          <button class="btn btn-primary search-submit" type="submit" aria-label="Lancer la recherche">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
          </button>
        </div>
      </form>
      <button
        class="btn btn-outline-secondary options-toggle"
        :class="{ 'options-toggle-active': expanded || activeOptionCount > 0 }"
        type="button"
        :aria-expanded="expanded"
        :aria-controls="optionsId"
        :aria-label="`Options de consultation${activeOptionCount ? `, ${activeOptionCount} personnalisée(s)` : ''}`"
        @click="emit('update:expanded', !expanded)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="8" cy="18" r="2" /></svg>
        <span>Options</span>
        <span v-if="activeOptionCount" class="badge rounded-pill text-bg-primary">{{ activeOptionCount }}</span>
      </button>
    </div>

    <form v-show="expanded" :id="optionsId" class="consultation-panel mb-4" @submit.prevent="emit('apply')">
      <div class="d-flex align-items-start justify-content-between gap-3 mb-3">
        <div>
          <h2 class="h6 mb-1">Options de consultation</h2>
          <p class="small text-secondary mb-0">{{ description }}</p>
        </div>
        <button class="btn-close" type="button" aria-label="Fermer les options" @click="emit('update:expanded', false)"></button>
      </div>
      <slot />
      <div class="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-3 pt-3 border-top">
        <button class="btn btn-link text-secondary" type="button" @click="emit('reset')">Réinitialiser</button>
        <button class="btn btn-primary" type="submit">Appliquer les options</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  search: string
  expanded: boolean
  activeOptionCount: number
  optionsId: string
  placeholder: string
  searchLabel: string
  description?: string
}>(), {
  description: 'Affinez et ordonnez les résultats.',
})

const emit = defineEmits<{
  'update:search': [value: string]
  'update:expanded': [value: boolean]
  search: []
  apply: []
  reset: []
}>()
</script>
