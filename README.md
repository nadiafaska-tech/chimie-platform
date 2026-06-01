# ChimiePro — Plateforme Pédagogique de Chimie

Plateforme web pédagogique et interactive pour les étudiants en licence de chimie (L1, L2, L3).

## Stack Technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React.js + Tailwind CSS + Framer Motion |
| Backend | Node.js + Express.js |
| Base de données | PostgreSQL |
| Authentification | JWT (httpOnly cookies) |
| Contenu | Fichiers JSON |

---

## Prérequis

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14
- **npm** ≥ 9

---

## Installation

### 1. Cloner le projet
```bash
git clone <url-du-repo>
cd chimie-platform
```

### 2. Configurer le backend

```bash
cd server
npm install
cp .env.example .env
```

Modifiez `.env` :
```env
PORT=5000
DATABASE_URL=postgresql://VOTRE_USER:VOTRE_MDP@localhost:5432/chimie_platform
JWT_SECRET=un_secret_tres_long_et_aleatoire_ici
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### 3. Créer la base de données PostgreSQL

```sql
-- Dans psql ou pgAdmin :
CREATE DATABASE chimie_platform;
```

Le schéma est créé automatiquement au démarrage du serveur.

### 4. Configurer le frontend

```bash
cd ../client
npm install
```

---

## Démarrage

### Backend (terminal 1)
```bash
cd server
npm run dev
# → Serveur sur http://localhost:5000
```

### Frontend (terminal 2)
```bash
cd client
npm start
# → Application sur http://localhost:3000
```

---

## Créer un compte Administrateur (Professeur)

Après inscription normale, exécutez dans PostgreSQL :
```sql
UPDATE users SET role = 'admin' WHERE email = 'votre@email.com';
```

---

## Ajouter du contenu

Le professeur fournit le contenu sous forme de fichiers JSON dans `client/src/data/` :

| Fichier | Description |
|---------|-------------|
| `cours.json` | Cours structurés par chapitres |
| `exercices.json` | Exercices avec réponses et explications |
| `examens.json` | Sujets d'examens avec corrections |
| `qcm.json` | QCM à choix multiples |

### Format cours.json
```json
[
  {
    "id": "identifiant-unique",
    "titre": "Titre du cours",
    "annee": "L1",
    "discipline": "Chimie Générale",
    "description": "Description courte",
    "chapitres": [
      { "titre": "Chapitre 1", "contenu": "Contenu du chapitre..." }
    ]
  }
]
```

### Format qcm.json
```json
[
  {
    "id": "qcm-unique",
    "discipline": "Chimie Physique",
    "annee": "L2",
    "titre": "Titre du QCM",
    "questions": [
      {
        "enonce": "Question ?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "bonne_reponse": 0,
        "explication": "Explication de la bonne réponse."
      }
    ]
  }
]
```

---

## Déploiement (Railway ou Render)

### Backend sur Railway/Render
1. Créez un service Web → `server/`
2. Commande de build : `npm install`
3. Commande de démarrage : `npm start`
4. Ajoutez les variables d'environnement (`DATABASE_URL`, `JWT_SECRET`, etc.)
5. Ajoutez un service PostgreSQL et copiez l'URL de connexion

### Frontend sur Vercel/Netlify
1. Créez un site → `client/`
2. Build command : `npm run build`
3. Publish directory : `build`
4. Variable d'environnement : `REACT_APP_API_URL=https://votre-backend.railway.app`

> Si vous déployez le frontend séparément, mettez à jour `axios.defaults.baseURL` dans `AuthContext.jsx`.

---

## Structure du Projet

```
chimie-platform/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── pages/             # Toutes les pages
│   │   ├── components/        # Composants réutilisables
│   │   ├── context/           # AuthContext (JWT + tracking)
│   │   └── data/              # Fichiers JSON du contenu
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── routes/                # auth, progress, comments, dashboard
│   ├── middleware/            # JWT, admin
│   ├── db/                    # Pool PostgreSQL + schéma SQL
│   └── server.js
│
└── README.md
```

---

## Fonctionnalités

- **Étudiants** : inscription, connexion, navigation libre, feedback instantané sur exercices, scores QCM, progression automatique, commentaires
- **Professeur/Admin** : dashboard avec statistiques en temps réel, tableau des étudiants, scores moyens, ressources populaires
- **Sécurité** : JWT httpOnly, bcrypt, CORS, validation express-validator

---

## Disciplines couvertes

- Chimie Générale (L1)
- Chimie Organique (L2)
- Chimie Inorganique (L3)
- Chimie Analytique (L2)
- Chimie Physique (L2)
