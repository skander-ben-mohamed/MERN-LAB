# 04 – Vérification, défis et points de sécurité

Ce document reprend les 5 checkpoints du cours et les 3 défis. Les résultats sont ceux de tests réels faits sur cette machine (API sur `localhost:5000`, MongoDB local, React sur `localhost:5173`).

## Checkpoints du cours

| # | Checkpoint | Résultat | Preuve |
|---|---|---|---|
| 1 | Sécurité BFF : `POST /api/ai/draft` sans Bearer renvoie `401` | **Validé** | curl : `401` |
| 2 | Qualité du prompt : 3 paragraphes, sans Markdown, publication propre | **Non validé** : seul le mode démo a tourné (pas de clé Gemini). Le prompt est écrit, mais sa sortie réelle n'a pas été observée | Voir [02](02-session9-gemini-ai.md#ce-qui-nest-pas-vérifié) |
| 3 | `GET /api/health` renvoie `200` avec `status: OK` | **Validé** | `{"status":"OK","database":"connected",...}` |
| 4 | Pas de `.env` ni de clé dans Git | **Partiellement** : `.gitignore` en place, mais le dépôt Git n'est pas encore initialisé. À vérifier après `git init` (Phase A) | `git status` non exécuté |
| 5 | F5 sur `/articles/1` ou `/nouveau` sans 404 | **Validé en local** (Vite), **à vérifier sur Vercel** avec `vercel.json` | Test navigateur « deep link refresh » OK |

## Test navigateur (Playwright + Google Chrome)

Parcours complet exécuté automatiquement : **12/12 vérifications réussies**.

| Vérification | Résultat |
|---|---|
| Un visiteur va sur `/nouveau` et est redirigé vers `/login` | OK |
| La connexion redirige vers `/articles` | OK |
| La navbar affiche `Logout (nom)` | OK |
| Le token est dans `localStorage` | OK |
| La session survit à F5 | OK |
| Le brouillon Gemini remplit la zone de texte | OK |
| La requête de brouillon contient `Authorization: Bearer ...` | OK |
| La publication envoie l'article puis revient à la liste | OK |
| Le résumé affiche 3 points (réponse `200`) | OK |
| F5 sur le détail d'un article ne change pas l'URL | OK |
| Après déconnexion, `/nouveau` redirige vers `/login` | OK |
| Une route inconnue affiche la page 404 | OK |

Les captures correspondantes sont dans [screenshots/](screenshots/) (numérotées 01 à 09).

## Tests API (curl)

| Test | Résultat attendu | Résultat obtenu |
|---|---|---|
| `POST /api/articles` sans token | 401 | 401 |
| `POST /api/ai/draft` sans token | 401 | 401 |
| `POST /api/ai/draft` avec token | 200 + brouillon | 200 |
| `POST /api/ai/draft` avec ton `Pirate` | 400 | 400, liste des tons autorisés |
| 12 requêtes `POST /api/ai/draft` en une minute | 10 acceptées, puis 429 | 8 × 200 (le test précédent avait déjà compté 2 requêtes), puis 429 |
| `GET /api/articles` sans token | 200 | 200 |
| `GET /api/health` | 200 OK | 200 OK |
| Origine autorisée (`localhost:5173`) | En-tête `Access-Control-Allow-Origin` | Présent |
| Origine non autorisée (`https://evil.example`) | Pas d'en-tête CORS | Absent (le navigateur bloque) |
| `npm start` (commande de Render) | Serveur démarre | OK |

## Défi 1 – Sélecteur de ton ([Niveau 1]) : **réalisé**

- Liste déroulante *Ton de l'assistant IA* dans `ArticleCreate.jsx` (Academic, Beginner-Friendly, Concise).
- Le ton est envoyé à `POST /api/ai/draft`, validé côté serveur (`400` si inconnu).
- `genererBrouillon(titre, ton)` injecte une consigne de ton dans le bloc FORMAT du prompt système.
- **Limite :** avec le mode démo, le texte change seulement par le libellé du ton. L'effet réel sur le style ne se voit qu'avec une clé Gemini.

## Défi 2 – Limitation de débit ([Niveau 2]) : **réalisé et testé**

- `express-rate-limit` : **10 requêtes par minute et par IP** sur `POST /api/ai/draft`.
- Le limiteur est placé **avant** `protect`, pour que même les requêtes sans token soient comptées.
- Test : les requêtes au-delà de la 10e reçoivent `429 Too Many Requests` avec le message *Too many AI requests, please retry in a minute.*

## Défi 3 – Déploiement en direct ([Niveau 3]) : **non réalisé ici**

Il demande vos comptes MongoDB Atlas, Render, Vercel et GitHub, ainsi que vos secrets. La procédure pas à pas est dans [03](03-session9-cloud-hardening.md#étape-4--déploiement-à-faire-par-vous). Une fois les deux URLs obtenues, les noter dans `README.md` comme demandé par le cours.

## Points de sécurité relevés

| Gravité | Constat | État |
|---|---|---|
| **Corrigé** | `POST /api/users/register` acceptait `role` dans le corps. Un visiteur pouvait se créer un compte **admin** (testé : `role: admin` renvoyé). | Corrigé dans `back/controller/userController.js` : le rôle est toujours `user`. Testé à nouveau : `role: user`. |
| Moyen | `POST /api/ai/summarize` n'a pas de `protect` (conforme au cours), donc n'importe qui peut consommer le quota Gemini sans limite. | Non modifié. Suggestion : ajouter `protect` et le même limiteur. |
| Moyen | `JWT_SECRET` du fichier `.env` est une valeur de développement. | Sur Render, mettre une valeur longue et aléatoire (voir [03](03-session9-cloud-hardening.md)). |
| Info | Sans clé Gemini, le serveur renvoie un texte de démonstration sans erreur. Pratique en cours, mais à ne pas laisser en production sans clé. | Comportement voulu par le cours. |

## Données de test créées

Pendant les tests, des comptes et des articles de test ont été ajoutés à la base locale `mern_blog` (dont des comptes `probe-*@test.tn`). Ils n'existent que dans la base locale, pas dans Atlas. Vous pouvez les supprimer avec `mongosh mern_blog --eval "db.users.deleteMany({email:/probe/})"`.
