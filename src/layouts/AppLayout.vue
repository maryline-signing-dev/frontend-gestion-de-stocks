<template>
  <div class="app-shell min-vh-100">
    <header class="app-header border-bottom bg-white">
      <div class="container-fluid d-flex align-items-center justify-content-between px-4 py-3">
        <RouterLink class="brand text-decoration-none" to="/" aria-label="SPADS, accueil">
          <span class="brand-mark" aria-hidden="true">S</span>
          <span>SPADS</span>
        </RouterLink>
        <span class="text-secondary small">Gestion de stock</span>
      </div>
    </header>
    <main class="container py-5">
      <RouterView />
    </main>
  </div>
</template>
