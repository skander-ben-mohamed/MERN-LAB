# Séance 7 (Consolidée) -- Starter Étudiant : React Router SPA & Axios / Express

## Démarrage rapide (2 terminaux)

1. Installer les dépendances une seule fois :
   ```bash
   npm install
   ```
2. **Terminal 1 -- Lancer l'API Express (dossier `../back`, Port 5000) :**
   ```bash
   cd ../back && npm install && npm run dev
   ```
   Le fichier `back/.env` doit contenir `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY` (voir le rapport).
3. **Terminal 2 -- Lancer le client React Vite (Port 5173) :**
   ```bash
   npm run dev
   ```

## Travail à réaliser pas-à-pas

### Volet 1 : Navigation Multi-Pages avec React Router
- **Étape 1 (`src/main.jsx`) :** Importer `BrowserRouter` et envelopper `<App />`.
- **Étape 2 (`src/components/Navbar.jsx`) :** Remplacer les balises `<a href>` par `<NavLink to="...">`.
- **Étape 3 (`src/layouts/RootLayout.jsx` & `src/App.jsx`) :** Placer `<Outlet />` dans `RootLayout.jsx`, puis déclarer `<Routes>` et les 5 `<Route>` dans `App.jsx`.

### Volet 2 : Communication Front-Back avec Axios
- **Étape 1 (`src/services/api.js`) :** **Créer manuellement** le dossier `src/services/` et le fichier `api.js` avec `axios.create({ baseURL: 'http://localhost:5000/api' })`.
- **Étape 2 (`src/pages/ArticleList.jsx`) :** Déclarer `[articles, loading, error]` et charger `GET /articles` avec `useEffect`.
- **Étape 3 (`src/pages/ArticleDetail.jsx`) :** Extraire `:id` avec `useParams()` et charger `GET /articles/:id`.
- **Étape 4 (`src/pages/ArticleCreate.jsx`) :** Envoyer `POST /articles` puis rediriger vers `/articles` avec `useNavigate()`.

## Sessions 8 et 9 (ajouts)

- **Session 8 :** `src/redux/authSlice.js` + `store.js` (session persistante), `src/services/api.js` (intercepteur Bearer), `Login.jsx`, `Register.jsx`, `ProtectedRoute.jsx` (garde de `/nouveau`), déconnexion dans `Navbar.jsx`.
- **Session 9 :** bouton *Generate Draft (Gemini)* dans `ArticleCreate.jsx`, panneau *Résumer en 3 points* dans `ArticleDetail.jsx`, `VITE_API_URL` dans `api.js`, `vercel.json` (rewrite SPA).
- Rapport complet, captures d'écran et procédure de déploiement : dossier `../rapport/`.
