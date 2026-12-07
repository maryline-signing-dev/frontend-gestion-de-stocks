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

Configurer `VITE_API_PROXY_TARGET` dans `.env.local` avec l’origine du Backend local (par défaut `http://localhost:3000`). Le préfixe `/api` est retiré par le proxy Vite afin de joindre les routes Backend (`/auth`, etc.). En production, le reverse proxy devra appliquer la même correspondance, ou `VITE_API_BASE_URL` pourra désigner une origine API directement accessible. `VITE_API_WITH_CREDENTIALS` active `withCredentials` uniquement si un mécanisme de session par cookie est utilisé. Aucun secret ne doit être placé dans une variable `VITE_*`.

## Authentification

Le Backend SPADS utilise un jeton opaque dans `Authorization: Bearer`, et non une session cookie. Le frontend appelle `POST /auth/login`, `GET /auth/me` et `POST /auth/logout`. Le jeton est conservé dans `sessionStorage` pour la durée de l’onglet afin de restaurer la session après rechargement; il n’est pas placé dans `localStorage`. Comme toute donnée accessible au JavaScript, il reste exposé en cas de faille XSS : maintenir les dépendances à jour et éviter l’injection de contenu non fiable.

## Module Produits

Le catalogue utilise le moteur transversal via `GET /products` : recherche dans la désignation, la description et l’unité ; filtres sur l’état, l’unité et les autorisations de réception/livraison ; tri, pagination et groupement par état, unité ou autorisations de réception/livraison. Les groupes décrivent les lignes de la page courante. Le module inclut également `GET /products/:idProduct`, `POST /products`, `PUT /products/:idProduct` et les actions `PATCH /products/:idProduct/status`, `/archive` et `/restore`. La consultation requiert `consulter les produits`; les modifications requièrent `gérer les produits`. Les produits sont archivés plutôt que supprimés. Une désignation similaire demande une confirmation explicite du Backend. L’API actuelle ne permet pas de retirer un prix déjà défini : le formulaire l’indique et bloque cette modification silencieuse.

## Administration des accès

Les modules Utilisateurs, Rôles et Permissions sont réservés au rôle `Superadministrateur` et à la permission de gestion correspondante. Utilisateurs utilise `GET/POST /users`, `GET/PUT /users/:idUser`, les actions `enable`/`disable`, et les routes d’affectation des rôles et permissions directes. Le formulaire ne propose pas de changement de mot de passe car le Backend ne fournit pas de route dédiée. Rôles utilise `GET/POST /roles`, `GET/PUT /roles/:idRole`, `enable`/`disable` et les routes d’affectation des permissions. Permissions utilise `GET/POST /permissions`, `GET/PUT /permissions/:idPerm`; elle n’a pas d’action de suppression dans l’API. Les listes utilisent recherche, pagination et les options de consultation prises en charge par chaque endpoint.

## Module Flux

Le module utilise `GET/POST /flows`, `GET/PUT /flows/:idFlow`, `PATCH /flows/:idFlow/status` et `PATCH /flows/:idFlow/cancel`. La consultation propose recherche, filtres sur produit/sens/état/période, tri, pagination et groupement selon les champs prévus par l’API. Un flux planifié peut être modifié; les transitions et l’annulation respectent les états acceptés par le Backend. L’accès à la liste/fiche nécessite `consulter les flux`, et les écritures nécessitent `gérer les flux`. Le choix d’un produit nécessite aussi `consulter les produits`, car l’API Flux ne propose pas de route de recherche de produits.

## Module Analyses

Les analyses sont accessibles depuis la fiche produit selon les permissions disponibles : disponibilité via `GET /availability/:idProduct`, rotation via `GET /rotation/:idProduct` et rupture via `GET /ruptures/:idProduct`. La disponibilité permet une date cible historique, actuelle ou future. Rotation et rupture acceptent le mode automatique ou une période personnalisée terminée au plus tard aujourd’hui. Les estimations affichent explicitement les limites d’historique calculées par le Backend; le frontend ne fabrique aucune prévision. L’accès dans l’interface dépend aussi de `consulter les produits`, nécessaire pour ouvrir une fiche produit.

## Vérifications et build

```sh
npm run typecheck
npm run build
npm run preview
```

Le build de production est généré dans `dist/`. Vue Router utilise l’historique HTML5 : l’hébergement de production devra réécrire les chemins inconnus vers `index.html`. En cas d’API sur une autre origine avec cookies, le Backend et le déploiement devront autoriser explicitement l’origine du frontend et les cookies inter-origines.

## Conventions

Utiliser la Composition API avec `<script setup lang="ts">`. Garder les appels API dans `services/`, typer les contrats à partir du Backend et gérer les erreurs sans données de substitution. Les chemins relatifs sont importés via l’alias `@/`.
