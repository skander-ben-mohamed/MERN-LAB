# 01 – Session 8 : Authentification JWT avec Redux Toolkit

**Objectif :** relier l'application React à l'authentification JWT de l'API, garder la session après F5, injecter automatiquement le token dans les requêtes et protéger la page de publication.

**Audience :** étudiant et enseignant, pour suivre ce qui a été fait étape par étape.

## Étape 0 – API JWT (déjà présente dans `back/`)

**Ce qu'on a fait :** rien à écrire, la partie serveur existait déjà.

- `POST /api/users/register` crée l'utilisateur, hache le mot de passe avec bcrypt et renvoie un token.
- `POST /api/users/login` vérifie le mot de passe et renvoie `{ _id, name, email, role, token }`.
- `protect` (`back/middlewares/authMiddleware.js`) vérifie le header `Authorization: Bearer <token>` avec `jwt.verify`. Sans token ou avec un token invalide, la réponse est `401`.
- `POST /api/articles` est protégé par `protect`.

**Vérification (curl) :**

| Requête | Résultat |
|---|---|
| `POST /api/articles` sans token | `401 Unauthorized` |
| `POST /api/ai/draft` sans token | `401 Unauthorized` |
| `POST /api/articles` avec token | `201` et l'article créé, avec son auteur |

## Étape 1 – `authSlice` et `store` (Redux Toolkit)

**Ce qu'on a fait :**

- `src/redux/authSlice.js` : un slice `auth` avec deux actions, `loginSuccess` (enregistre `token` et `user`) et `logout` (les supprime).
- Le **state initial** lit `localStorage` au démarrage. C'est ce qui garde la session après un F5.
- `src/redux/store.js` : `configureStore({ reducer: { auth: authReducer } })`.
- `src/main.jsx` : l'application est enveloppée dans `<Provider store={store}>` puis `<BrowserRouter>`.

**Pourquoi :** le token et l'utilisateur sont dans un endroit unique, visibles dans Redux DevTools, et accessibles en dehors des composants React.

## Étape 2 – Intercepteur Axios (`src/services/api.js`)

**Ce qu'on a fait :** `api.js` crée une instance Axios. Un intercepteur lit `store.getState().auth.token` avant chaque requête et ajoute `Authorization: Bearer <token>`.

**Pourquoi :** les pages n'ont plus à gérer le token. `ArticleCreate.jsx` fait simplement `api.post(...)`, et le header est ajouté automatiquement.

## Étape 3 – Connexion (`src/pages/Login.jsx`)

**Ce qu'on a fait :**

1. Envoi de `{ email, password }` à `POST /users/login`.
2. `dispatch(loginSuccess({ token, user }))`.
3. Redirection vers `/articles` avec `navigate`.
4. En cas d'échec, le message de l'API s'affiche dans un encadré rouge.

**Ajout :** `src/pages/Register.jsx` crée un compte avec `POST /users/register`, puis connecte directement l'utilisateur.

### Captures

**1.1 – Garde : un visiteur non connecté qui ouvre `/nouveau` est renvoyé vers `/login`**

![Redirection vers login](screenshots/01-guard-redirect-login.png)

**1.2 – Formulaire de connexion**

![Formulaire de connexion](screenshots/02-login-form.png)

**1.3 – Après connexion : liste des articles, navbar avec le nom de l'utilisateur et le bouton Logout**

![Liste après connexion](screenshots/03-articles-list-logged-in.png)

**1.4 – Page d'inscription**

![Page register](screenshots/08-register-page.png)

## Étape 4 – Garde de route (`<ProtectedRoute>`) et déconnexion

**Ce qu'on a fait :**

- `src/components/ProtectedRoute.jsx` lit `state.auth.user` avec `useSelector`. Si l'utilisateur est absent, il renvoie `<Navigate to="/login" replace />`.
- `src/App.jsx` : la route `nouveau` est enveloppée dans `<ProtectedRoute>`.
- `src/components/Navbar.jsx` : si un utilisateur est connecté, le bouton `Logout (nom)` appelle `dispatch(logout())` puis va sur `/login`. Sinon, le lien `Login` s'affiche.

**Pourquoi :** masquer un lien ne protège pas une route. La garde bloque aussi l'accès quand on tape l'URL à la main. La vraie sécurité reste côté serveur (`protect`).

### Captures

**1.5 – Après déconnexion, `/nouveau` redirige à nouveau vers `/login`**

![Après logout](screenshots/07-after-logout-login.png)

**1.6 – Page 404 (route inconnue)**

![404](screenshots/09-not-found.png)

## Fichiers modifiés ou créés (Session 8)

- Créés : `front/src/redux/authSlice.js`, `front/src/redux/store.js`, `front/src/services/api.js`, `front/src/components/ProtectedRoute.jsx`, `front/src/pages/Login.jsx`, `front/src/pages/Register.jsx`
- Modifiés : `front/src/main.jsx`, `front/src/App.jsx`, `front/src/layouts/RootLayout.jsx`, `front/src/components/Navbar.jsx`, `front/src/pages/ArticleList.jsx`, `front/src/pages/ArticleDetail.jsx`, `front/src/pages/ArticleCreate.jsx`
- Côté API (`back/`) : `articleController.js` et `articleRouter.js` (lecture publique `GET /api/articles` et `GET /api/articles/:id`, les écritures restent protégées)
