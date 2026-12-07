# SPADS Frontend

Frontend initialisé avec Vue 3, TypeScript, Vite, Bootstrap 5, Vue Router, Pinia et Axios.

## Organisation

- `src/components/` : composants réutilisables (à mesure des besoins).
- `src/layouts/` : structures générales de pages.
- `src/router/` : routes Vue Router.
- `src/services/` : communication HTTP centralisée.
- `src/stores/` : état partagé Pinia (à mesure des besoins).
- `src/types/` : contrats TypeScript (à partir des contrats Backend).
- `src/composables/`, `src/utils/` : logique et fonctions réutilisables.
- `src/views/` : pages.
- `src/assets/`, `src/styles/` : ressources et styles globaux.

Les dossiers métier seront créés au fur et à mesure des modules validés.

## Installation et lancement

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

Configurer `VITE_API_BASE_URL` dans `.env.local` avec l’URL de base réellement exposée par le Backend (ou son reverse proxy). `VITE_API_WITH_CREDENTIALS` active `withCredentials` pour un mécanisme de session par cookie. Aucun secret ne doit être placé dans une variable `VITE_*`.

## Vérifications et build

```sh
npm run typecheck
npm run build
npm run preview
```

Le build de production est généré dans `dist/`. Vue Router utilise l’historique HTML5 : l’hébergement de production devra réécrire les chemins inconnus vers `index.html`. En cas d’API sur une autre origine avec cookies, le Backend et le déploiement devront autoriser explicitement l’origine du frontend et les cookies inter-origines.

## Conventions

Utiliser la Composition API avec `<script setup lang="ts">`. Garder les appels API dans `services/`, typer les contrats à partir du Backend et gérer les erreurs sans données de substitution. Les chemins relatifs sont importés via l’alias `@/`.
