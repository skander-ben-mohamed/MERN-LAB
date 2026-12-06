# Rapport – MERN Lab 8 + 9 (Sessions 8 & 9)

Projet : `front/` (React + Vite + Redux Toolkit + React Router) et `back/` (Express + MongoDB + JWT + Gemini).

## Sommaire

| Document | Contenu | État |
|---|---|---|
| [01 – Session 8 : JWT & Redux](01-session8-jwt-redux.md) | authSlice, store, intercepteur Axios, Login, Register, `<ProtectedRoute>`, logout | Terminé et testé |
| [02 – Session 9 : Gemini AI](02-session9-gemini-ai.md) | Service Gemini (prompt structuré), routeur `/api/ai`, bouton *Generate Draft*, panneau *Résumer* | Terminé (mode démo, sans clé) |
| [03 – Session 9 : Durcissement & Cloud](03-session9-cloud-hardening.md) | `VITE_API_URL`, CORS, `/api/health`, `vercel.json`, procédure de déploiement | Code prêt, déploiement à faire par vous |
| [04 – Vérification & défis](04-verification-and-challenges.md) | Checkpoints du cours, défis 1 et 2, défi 3, points de sécurité | Résultats réels |

Captures d'écran : dossier [screenshots/](screenshots/).

## Comment lancer le projet

```bash
# Terminal 1 – API (port 5000) – MongoDB local ou Atlas dans back/.env
cd back
npm install
npm run dev

# Terminal 2 – React (port 5173)
cd front
npm install
npm run dev
```

Compte de test du cours : `etudiant@polytecsousse.tn` / `mern2026` (à créer une fois via *Créer un compte*, ou via `POST /api/users/register`).

## Écarts volontaires avec le PDF du cours

Le PDF suppose une API `server/server.js` avec un tableau d'utilisateurs en mémoire. Le projet réel est déjà une API Mongoose (`back/`), donc on a adapté le code au projet existant plutôt que de le réécrire :

| Cours | Projet réalisé | Raison |
|---|---|---|
| `POST /api/auth/login` | `POST /api/users/login` | Routeur utilisateurs déjà existant, avec JWT et MongoDB |
| Champs `titre`, `contenu`, `auteur`, `categorie` | `title`, `content`, `author.name` | Modèle `articleModel.js` existant (pas de catégorie) |
| Port 5000 (cours) / 3000 (ancien `back`) | Port 5000 par défaut | Aligné avec `api.js` |
| `server/` | `back/` | Structure front/back du projet |
| Express + cors dans `front/` | Supprimé du front | Le serveur vit dans `back/` |

## État global

- Code front et back : **complet** pour les Sessions 8 et 9, y compris les défis 1 et 2.
- Tests : **12/12** parcours navigateur réussis et tests API passés (voir [04](04-verification-and-challenges.md)).
- Non réalisé ici, car cela demande vos comptes et vos secrets : clé Gemini réelle, MongoDB Atlas, Render, Vercel, GitHub (défi 3). La procédure est dans [03](03-session9-cloud-hardening.md).
