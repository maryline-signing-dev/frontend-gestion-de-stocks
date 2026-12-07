<template>
  <form class="analysis-period-form mb-4" @submit.prevent="submit">
    <div class="row g-3 align-items-end">
      <div class="col-12 col-md-4"><label class="form-label" :for="`${id}-mode`">Période d’analyse</label><select :id="`${id}-mode`" v-model="mode" class="form-select"><option value="automatic">Automatique</option><option value="custom">Période personnalisée</option></select></div>
      <template v-if="mode==='custom'"><div class="col-12 col-md-3"><label class="form-label" :for="`${id}-from`">Du</label><input :id="`${id}-from`" v-model="from" class="form-control" type="date" :max="yesterday"></div><div class="col-12 col-md-3"><label class="form-label" :for="`${id}-to`">Au</label><input :id="`${id}-to`" v-model="to" class="form-control" type="date" :max="today"></div></template>
      <div class="col-12 col-md-auto"><button class="btn btn-primary" type="submit" :disabled="loading"><span v-if="loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Calculer</button></div>
    </div>
    <p v-if="error" class="text-danger small mt-2 mb-0" role="alert">{{error}}</p>
    <p v-if="mode==='automatic'" class="form-text mb-0 mt-2">La période est déterminée par les données de référence du produit et la date actuelle.</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { AnalysisPeriod } from '@/types/analysis'

withDefaults(defineProps<{id:string;loading?:boolean}>(),{loading:false})
const emit=defineEmits<{submit:[period:AnalysisPeriod]}>()
function utcDay(date:Date):string{return date.toISOString().slice(0,10)}
const today=utcDay(new Date()),yesterday=utcDay(new Date(Date.now()-86_400_000)),from=ref(utcDay(new Date(Date.now()-30*86_400_000))),to=ref(today),mode=ref<'automatic'|'custom'>('automatic'),error=ref('')
function submit():void{error.value='';if(mode.value==='custom'){if(!from.value||!to.value){error.value='Choisissez une date de début et une date de fin.';return}if(from.value>=to.value){error.value='La date de début doit précéder la date de fin.';return}if(to.value>today){error.value='La période doit se terminer au plus tard aujourd’hui.';return}emit('submit',{mode:'custom',from:from.value,to:to.value});return}emit('submit',{mode:'automatic'})}
</script>
