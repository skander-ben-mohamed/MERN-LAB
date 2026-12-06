# 02 – Session 9 : Assistant Google Gemini (BFF, prompt structuré, JSON)

**Objectif :** ajouter un assistant IA sans exposer la clé API. Le navigateur n'appelle jamais Gemini : il appelle notre API Express, qui vérifie le JWT puis appelle Gemini.

**Principe (BFF – Backend For Frontend) :**

```
React (ArticleCreate.jsx)  --POST /api/ai/draft + Bearer-->  Express (aiRouter.js)
                                                              | protect (JWT)
                                                              | genererBrouillon()
                                                              v
                                                     Google Gemini (@google/genai)
```

La clé `GEMINI_API_KEY` reste dans `back/.env`, qui n'est pas versionné.

## Étape 1 – Service Gemini et routeur `/api/ai`

**Ce qu'on a fait :**

- Installation : `@google/genai` (SDK officiel), `express-rate-limit` (défi 2).
- `back/services/geminiService.js` :
  - **Règles fixes** (ROLE, AUDIENCE, FORMAT, SECURITY) dans `system_instruction`.
  - **Données de l'utilisateur** (le titre) dans `input`, entourées de balises `<sujet>...</sujet>`. La règle SECURITY demande au modèle de traiter ce contenu comme une donnée et non comme une instruction. C'est la défense contre l'injection de prompt.
  - `resumerArticle` demande une réponse JSON conforme à un schéma (`points` : tableau de 3 chaînes, `tempsLecture` : entier).
  - **Mode démo** : si `GEMINI_API_KEY` est absente ou commence par `votre_cle`, une réponse fixe est renvoyée. Cela permet de tester sans clé.
- `back/routes/aiRouter.js` :
  - `POST /api/ai/draft` : protégée par `protect`, validation du titre (3 caractères minimum).
  - `POST /api/ai/summarize` : sans `protect`, comme dans le cours. Validation du contenu (30 caractères minimum).
- `back/server.js` : `require("dotenv").config()` en premier, puis `app.use("/api/ai", aiRoutes)`.

**Pourquoi :** un prompt structuré donne des réponses prévisibles (format, longueur, pas de Markdown), et une clé côté serveur ne peut pas être volée depuis le bundle JavaScript.

**Vérification (curl) :**

| Requête | Résultat |
|---|---|
| `POST /api/ai/draft` sans token | `401` |
| `POST /api/ai/draft` avec token, ton `Concise` | `200` `{ brouillon: "[Demo Mode] ..." }` |
| `POST /api/ai/draft` avec ton inconnu (`Pirate`) | `400` avec la liste des tons autorisés |
| `POST /api/ai/summarize` avec contenu valide | `200` `{ points: [3 chaînes], tempsLecture: 2 }` |

## Étape 2 – Brancher l'IA dans l'interface

### 2A – Bouton *Generate Draft (Gemini)* dans `ArticleCreate.jsx`

**Ce qu'on a fait :**

- État `loadingAI` pour désactiver le bouton et afficher « Generation... » pendant l'appel.
- `handleGenererIA` envoie `api.post('/ai/draft', { titre, ton })`. Le token est ajouté automatiquement par l'intercepteur de la Session 8. Il n'y a aucune gestion de token dans cette page.
- Le texte renvoyé remplit la zone *Contenu*. L'utilisateur relit, puis publie.
- **Défi 1 :** liste déroulante *Ton de l'assistant IA* (Academic, Beginner-Friendly, Concise). Le ton est transmis à l'API, validé côté serveur, et injecté dans le bloc FORMAT du prompt.

### 2B – Panneau *Résumer en 3 points* dans `ArticleDetail.jsx`

**Ce qu'on a fait :**

- Un bouton envoie `POST /api/ai/summarize` avec le titre et le contenu de l'article.
- La réponse JSON est affichée dans un encadré vert : le temps de lecture estimé, puis les 3 points sous forme de liste.

### Captures

**2.1 – Génération d'un brouillon (bouton violet) avant publication**

Le titre est saisi, le ton est *Concise*, et le brouillon renvoyé par l'API remplit la zone de contenu. La requête porte bien `Authorization: Bearer ...` (vérifié par le test navigateur).

![Brouillon Gemini](screenshots/04-create-gemini-draft.png)

**2.2 – Liste après publication**

![Après publication](screenshots/05-articles-after-publish.png)

**2.3 – Détail de l'article avec le panneau de résumé**

Le texte affiché est le mode démo, car aucune clé Gemini n'est configurée (voir ci-dessous).

![Résumé](screenshots/06-article-detail-summary.png)

## Ce qui n'est pas vérifié

- **Appel réel à Gemini :** aucune clé `GEMINI_API_KEY` n'est présente dans le projet. Les captures et les tests montrent le **mode démo**. Le code d'appel suit la documentation du SDK (`ai.interactions.create`, vérifié présent dans `@google/genai` 3.7.0), mais il n'a pas été exécuté contre l'API Google. Pour le tester : créer une clé gratuite sur https://aistudio.google.com/apikey, la mettre dans `back/.env` à la place de `votre_cle_gemini`, puis relancer `npm run dev`.
- **Qualité du format (3 paragraphes, sans Markdown) :** cela ne peut être vérifié qu'avec une vraie réponse du modèle.

## Fichiers modifiés ou créés (Session 9, partie IA)

- Créés : `back/services/geminiService.js`, `back/routes/aiRouter.js`
- Modifiés : `back/server.js`, `back/package.json` (dépendances `@google/genai`, `express-rate-limit`, `cors`), `front/src/pages/ArticleCreate.jsx`, `front/src/pages/ArticleDetail.jsx`
