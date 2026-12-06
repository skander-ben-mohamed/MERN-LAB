# 03 – Session 9 : Durcissement pour la production et déploiement

**Objectif :** préparer le code pour un hébergement séparé : React sur Vercel, API Express sur Render, base MongoDB Atlas.

## Étape 3 – Durcissement du code (fait et testé en local)

### 3.1 – URL d'API dynamique (`VITE_API_URL`)

**Avant :** l'URL `http://localhost:5000/api` était écrite en dur.
**Après :** `front/src/services/api.js` lit `import.meta.env.VITE_API_URL`, avec `http://localhost:5000/api` comme valeur par défaut en local.

**Pourquoi :** en production, le front et l'API ne sont pas sur la même adresse. Sans cette variable, le navigateur appelle `localhost`, qui n'existe pas chez le visiteur.

### 3.2 – Réécriture SPA pour Vercel (`front/vercel.json`)

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Pourquoi :** sans cette règle, F5 sur `/articles/1` ou `/nouveau` demande à Vercel un fichier qui n'existe pas et affiche `404 NOT_FOUND`. Avec la règle, Vercel renvoie `index.html` et React Router prend la main.

### 3.3 – CORS en liste blanche (`back/server.js`)

- La variable `CORS_ORIGINS` contient la liste des origines autorisées, séparées par des virgules. Par défaut : `http://localhost:5173`.
- Une origine absente de la liste ne reçoit pas l'en-tête `Access-Control-Allow-Origin`, donc le navigateur bloque la requête.

**Vérification :** une requête avec `Origin: http://evil.example` ne reçoit pas d'en-tête CORS, et une requête avec `Origin: http://localhost:5173` en reçoit un.

### 3.4 – Sonde de santé `GET /api/health`

Réponse testée localement :

```json
{"status":"OK","database":"connected","uptimeSeconds":3}
```

Render appelle cette route pour savoir si le service est prêt.

### 3.5 – Fichiers ignorés par Git

- `back/.gitignore` : `.env`, `node_modules/`, `dist/`
- `front/.gitignore` : `node_modules/`, `dist/`, `.env`, `.env.local`

**Vérification :** la clé Gemini et `JWT_SECRET` ne doivent jamais apparaître dans Git.

## Étape 4 – Déploiement (à faire par vous)

Ces étapes demandent vos comptes GitHub, MongoDB Atlas, Render et Vercel. Je ne peux pas les créer à votre place, et je ne dois pas manipuler vos secrets. Suivez-les dans l'ordre, car chaque étape fournit l'URL ou la valeur dont la suivante a besoin.

**Phase A – GitHub**

1. Le projet n'est pas encore un dépôt Git. Dans `Lab 8+9/` : `git init`, puis `git status`, et vérifier que `back/.env` n'apparaît pas.
2. `git add .` puis `git commit -m "Final MERN Project"`.
3. Créer un dépôt vide sur github.com/new, puis `git remote add origin ...` et `git push -u origin main`.

**Phase B – MongoDB Atlas (M0 gratuit)**

1. Créer un cluster **M0 Free**, région proche (Paris ou Frankfurt).
2. *Database Access* : créer un utilisateur avec un mot de passe alphanumérique (sans `@`, `:`, `/`).
3. *Network Access* : ajouter `0.0.0.0/0` (les IP de Render changent à chaque déploiement).
4. *Connect → Drivers → Node.js* : copier l'URI `mongodb+srv://...` et garder-la pour `MONGODB_URI`.

**Phase C – Render (API)**

1. New → Web Service → choisir le dépôt. **Root Directory : `back`**.
2. Runtime Node, Instance Free, Build Command `npm install`, Start Command `npm start`.
3. Variables d'environnement :
   - `MONGODB_URI` = l'URI Atlas
   - `JWT_SECRET` = une longue chaîne aléatoire (ne pas réutiliser celle du `.env` local)
   - `GEMINI_API_KEY` = votre clé AI Studio
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `CORS_ORIGINS` = `http://localhost:5173` (on ajoutera l'URL Vercel à l'étape D)
4. Une fois le service « Live », ouvrir `https://<votre-api>.onrender.com/api/health` et vérifier le `200 OK`.

**Phase D – Vercel (React)**

1. Add New → Project → importer le dépôt. **Root Directory : `front`**.
2. Framework Vite, Build `npm run build`, Output `dist`.
3. Variable d'environnement : `VITE_API_URL` = `https://<votre-api>.onrender.com/api` (sans `/` final).
4. Déployer, puis noter l'URL, par exemple `https://<votre-app>.vercel.app`.
5. Revenir sur Render → `CORS_ORIGINS` = `http://localhost:5173,https://<votre-app>.vercel.app` (sans espace ni `/` final), puis sauvegarder. Render redémarre le service.
6. Test final : se connecter, ouvrir `/nouveau`, appuyer sur F5 (pas de 404), générer un brouillon, publier.

## Fichiers ajoutés ou modifiés (durcissement)

- `front/src/services/api.js` (URL dynamique)
- `front/vercel.json` (créé)
- `front/.gitignore`, `back/.gitignore` (créés)
- `back/server.js` (CORS liste blanche, `/api/health`, `PORT` par défaut 5000)
- `back/package.json` (script `start`)
