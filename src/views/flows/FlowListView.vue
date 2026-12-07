<template>
  <section aria-labelledby="flows-title">
    <header class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
      <div><p class="page-kicker mb-1">STOCK</p><h1 id="flows-title" class="page-title mb-0">Flux</h1></div>
      <RouterLink v-if="canManage" class="btn btn-primary" :to="{ name: 'flow-create' }">Enregistrer un flux</RouterLink>
    </header>
    <div class="card product-card border-0"><div class="card-body p-3 p-lg-4">
      <ConsultationToolbar v-model:search="searchInput" v-model:expanded="optionsOpen" :active-option-count="activeCount" options-id="flows-options" placeholder="Produit ou unité" search-label="Rechercher un flux par produit ou unité" description="Filtrez, triez, regroupez et paginez les flux." @search="applySearch" @apply="applyOptions" @reset="resetOptions">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-sm-6 col-lg-3"><label class="form-label" for="flow-product-search">Chercher un produit</label><div class="input-group"><input id="flow-product-search" v-model="productSearch" class="form-control" type="search" placeholder="Nom du produit" @keyup.enter="loadProducts"><button class="btn btn-outline-secondary" type="button" @click="loadProducts">Chercher</button></div><label class="form-label mt-2" for="flow-product">Produit</label><select id="flow-product" v-model="draftProduct" class="form-select"><option value="">Tous</option><option v-for="product in products" :key="product.idProduct" :value="product.idProduct">{{product.designation}}</option></select><small v-if="productError" class="text-danger">{{productError}}</small></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-type">Sens</label><select id="flow-type" v-model="draftType" class="form-select"><option value="">Tous</option><option value="INCOMING">Réception</option><option value="OUTGOING">Livraison</option></select></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-status">État</label><select id="flow-status" v-model="draftStatus" class="form-select"><option value="">Tous</option><option v-for="s in statusOptions" :key="s.value" :value="s.value">{{s.label}}</option></select></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-from">Du</label><input id="flow-from" v-model="draftFrom" class="form-control" type="date" /></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-to">Au</label><input id="flow-to" v-model="draftTo" class="form-control" type="date" /></div>
          <div class="col-12 col-sm-6 col-lg-3"><label class="form-label" for="flow-sort">Trier par</label><select id="flow-sort" v-model="draftSort" class="form-select"><option value="movementAt">Date du mouvement</option><option value="createdAt">Date d’enregistrement</option><option value="type">Sens</option><option value="status">État</option><option value="quantity">Quantité</option></select></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-order">Ordre</label><select id="flow-order" v-model="draftOrder" class="form-select"><option value="desc">Décroissant</option><option value="asc">Croissant</option></select></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-group">Grouper par</label><select id="flow-group" v-model="draftGroup" class="form-select"><option value="">Aucun</option><option value="productId">Produit</option><option value="type">Sens</option><option value="status">État</option></select></div>
          <div class="col-12 col-sm-6 col-lg-2"><label class="form-label" for="flow-limit">Lignes par page</label><input id="flow-limit" v-model.number="draftLimit" class="form-control" type="number" min="1" max="100" step="1" /><small v-if="limitError" class="text-danger" role="alert">{{limitError}}</small></div>
        </div>
      </ConsultationToolbar>
      <div v-if="error" class="alert alert-danger" role="alert">{{error}}</div>
      <div v-if="loading" class="py-5 text-center" role="status" aria-live="polite"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Chargement des flux…</div>
      <div v-else-if="!error && !flows.length" class="empty-products py-5 text-center"><h2 class="h5">Aucun flux trouvé</h2><p class="text-secondary mb-0">Ajustez la recherche ou les options de consultation.</p></div>
      <template v-else-if="!error">
        <div class="table-responsive"><table class="table align-middle product-table"><caption class="visually-hidden">Liste paginée des flux de stock</caption><thead><tr><th scope="col">Produit</th><th scope="col">Sens</th><th scope="col">Quantité</th><th scope="col">Date du mouvement</th><th scope="col">État</th><th scope="col"><span class="visually-hidden">Détails</span></th></tr></thead>
          <tbody v-for="group in visibleGroups" :key="group.group"><tr v-if="groupBy" class="product-group-row"><th colspan="6" scope="rowgroup">{{groupLabel(group.group)}} <span class="group-count">{{group.count}} flux</span></th></tr><tr v-for="flow in group.data" :key="flow.idFlow"><th scope="row"><RouterLink class="product-name-link" :to="{name:'flow-detail',params:{id:flow.idFlow}}">{{flow.product?.designation || productName(flow.productId)}}</RouterLink></th><td>{{flow.type==='INCOMING'?'Réception':'Livraison'}}</td><td>{{flow.quantity}} {{flow.product?.unit||''}}</td><td>{{formatDate(flow.movementAt)}}</td><td><span class="badge rounded-pill" :class="statusClass(flow.status)">{{statusLabel(flow.status)}}</span></td><td class="text-end"><RouterLink class="btn btn-sm btn-outline-secondary" :to="{name:'flow-detail',params:{id:flow.idFlow}}" :aria-label="`Voir le flux du ${formatDate(flow.movementAt)}`">Détails</RouterLink></td></tr></tbody>
        </table></div>
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mt-3 pt-3 border-top"><p class="small text-secondary mb-0">{{pagination.total}} flux · Page {{pagination.page}} sur {{Math.max(1,pagination.totalPages)}}</p><nav aria-label="Pagination des flux"><ul class="pagination pagination-sm mb-0"><li class="page-item"><button class="page-link" :disabled="page<=1" @click="changePage(page-1)">Précédent</button></li><li class="page-item"><button class="page-link" :disabled="page>=pagination.totalPages" @click="changePage(page+1)">Suivant</button></li></ul></nav></div>
      </template>
    </div></div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ConsultationToolbar from '@/components/common/ConsultationToolbar.vue'
import { flowService } from '@/services/flows'
import { productService } from '@/services/products'
import { getApiErrorMessage } from '@/utils/api-error'
import { useAuthStore } from '@/stores/auth'
import type { Product } from '@/types/product'
import type { FlowGroupField, FlowListResponse, FlowStatus, FlowType, StockFlow } from '@/types/flow'
import type { ConsultationGroup } from '@/types/consultation'

const auth = useAuthStore()
const canManage = auth.hasPermission('gérer les flux')
const statusOptions: { value: FlowStatus; label: string }[] = [{value:'PLANNED',label:'Planifié'},{value:'IN_PROGRESS',label:'En cours'},{value:'COMPLETED',label:'Réalisé'},{value:'CANCELLED',label:'Annulé'}]
const flows = ref<StockFlow[]>([]), groups = ref<ConsultationGroup<StockFlow>[]>([]), products = ref<Product[]>([])
const loading = ref(true), optionsOpen = ref(false), error = ref(''), productError = ref(''), limitError = ref('')
const searchInput = ref(''), appliedSearch = ref(''), productSearch=ref(''), productFilter = ref(''), typeFilter = ref<FlowType | ''>(''), statusFilter = ref<FlowStatus | ''>(''), from = ref(''), to = ref(''), sortBy = ref<'movementAt'|'createdAt'|'type'|'status'|'quantity'>('movementAt'), sortOrder = ref<'asc'|'desc'>('desc'), groupBy = ref<FlowGroupField|''>(''), page = ref(1), limit = ref(20)
const draftProduct=ref(''),draftType=ref<FlowType|''>(''),draftStatus=ref<FlowStatus|''>(''),draftFrom=ref(''),draftTo=ref(''),draftSort=ref(sortBy.value),draftOrder=ref(sortOrder.value),draftGroup=ref<FlowGroupField|''>(''),draftLimit=ref(20)
const pagination = ref<FlowListResponse['pagination']>({page:1,limit:20,total:0,totalPages:0})
const activeCount = computed(()=>[productFilter.value,typeFilter.value,statusFilter.value,from.value,to.value,sortBy.value!=='movementAt',sortOrder.value!=='desc',groupBy.value,limit.value!==20].filter(Boolean).length)
const visibleGroups = computed(()=>groupBy.value&&groups.value.length?groups.value:[{group:'',count:flows.value.length,data:flows.value}])
function formatDate(value:string):string{const d=new Date(value);return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('fr-CM',{dateStyle:'medium',timeStyle:'short'}).format(d)}
function statusLabel(s:FlowStatus):string{return statusOptions.find(x=>x.value===s)?.label??s}
function statusClass(s:FlowStatus):string{return s==='COMPLETED'?'text-bg-success':s==='CANCELLED'?'text-bg-secondary':s==='IN_PROGRESS'?'text-bg-primary':'text-bg-warning'}
function productName(id:string):string{return flows.value.find(f=>f.productId===id)?.product?.designation??products.value.find(p=>p.idProduct===id)?.designation??'Produit'}
function groupLabel(value:string):string{if(groupBy.value==='type')return value==='INCOMING'?'Réceptions':'Livraisons';if(groupBy.value==='status')return statusLabel(value as FlowStatus);return productName(value)}
function dateBoundary(value:string,endOfDay:boolean):string{const date=new Date(`${value}T${endOfDay?'23:59:59.999':'00:00:00'}`);return date.toISOString()}
async function load():Promise<void>{loading.value=true;error.value='';try{const result=await flowService.list({page:page.value,limit:limit.value,search:appliedSearch.value||undefined,sortBy:sortBy.value,sortOrder:sortOrder.value,...(productFilter.value?{productId:productFilter.value}:{}),...(typeFilter.value?{type:typeFilter.value}:{}),...(statusFilter.value?{status:statusFilter.value}:{}),...(from.value?{from:dateBoundary(from.value,false)}:{}),...(to.value?{to:dateBoundary(to.value,true)}:{}),...(groupBy.value?{groupBy:groupBy.value}:{})});flows.value=result.data;groups.value=result.groups??[];pagination.value=result.pagination}catch(e:unknown){flows.value=[];groups.value=[];error.value=getApiErrorMessage(e,'Impossible de charger les flux.')}finally{loading.value=false}}
async function loadProducts():Promise<void>{if(!auth.hasPermission('consulter les produits'))return;productError.value='';try{products.value=(await productService.list({page:1,limit:100,search:productSearch.value.trim()||undefined,sortBy:'designation',sortOrder:'asc',filters:{status:'ACTIVE'}})).data}catch(e:unknown){productError.value=getApiErrorMessage(e,'Les filtres par produit sont indisponibles.') }}
function applySearch():void{appliedSearch.value=searchInput.value.trim();page.value=1;void load()}
watch(optionsOpen,(open)=>{if(open){draftProduct.value=productFilter.value;draftType.value=typeFilter.value;draftStatus.value=statusFilter.value;draftFrom.value=from.value;draftTo.value=to.value;draftSort.value=sortBy.value;draftOrder.value=sortOrder.value;draftGroup.value=groupBy.value;draftLimit.value=limit.value;limitError.value=''}})
function applyOptions():void{if(draftFrom.value&&draftTo.value&&draftFrom.value>draftTo.value){limitError.value='La date de début doit précéder la date de fin.';return}if(!Number.isInteger(draftLimit.value)||draftLimit.value<1||draftLimit.value>100){limitError.value='Saisissez un nombre entier entre 1 et 100.';return}productFilter.value=draftProduct.value;typeFilter.value=draftType.value;statusFilter.value=draftStatus.value;from.value=draftFrom.value;to.value=draftTo.value;sortBy.value=draftSort.value;sortOrder.value=draftOrder.value;groupBy.value=draftGroup.value;limit.value=draftLimit.value;page.value=1;limitError.value='';optionsOpen.value=false;void load()}
function resetOptions():void{draftProduct.value='';draftType.value='';draftStatus.value='';draftFrom.value='';draftTo.value='';draftSort.value='movementAt';draftOrder.value='desc';draftGroup.value='';draftLimit.value=20;applyOptions()}
function changePage(next:number):void{if(next<1||next>pagination.value.totalPages)return;page.value=next;void load()}
onMounted(()=>{void load();void loadProducts()})
</script>
