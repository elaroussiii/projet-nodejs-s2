# Users Management API

API Node.js pour la gestion des utilisateurs avec Express et Prisma.

## Démarrage rapide

### 1. Installation du projet

- Cloner le dépôt : `git clone <votre-url-git>`
- Aller dans le dossier du projet : `cd users-management`
- Installer les dépendances : `npm install`

### 2. Variables d'environnement

Créer un fichier `.env` à la racine du projet avec le contenu suivant :

```env
PORT=3000
DATABASE_URL="file:./dev.db"
```

### 3. Configuration de la base de données

- Générer le client Prisma : `npx prisma generate`
- Appliquer le schéma à la base : `npx prisma db push`

### 4. Lancer l'application

- Démarrer en mode développement : `npm run dev`
- Ou en mode production : `npm start`

## Gestion des dépendances avec `npm`

- Installer un package : `npm install <nom-du-package>`
- Installer un package en dev : `npm install -D <nom-du-package>`
- Désinstaller un package : `npm uninstall <nom-du-package>`
- Mettre à jour un package : `npm update <nom-du-package>`

## Commandes Prisma utiles

- `npx prisma generate` : Génère le client Prisma
- `npx prisma db push` : Applique le schéma à la base de données
- `npx prisma studio` : Ouvre Prisma Studio pour explorer la base de données

---

## Auteur

AMIR BOUAZZA EL AROUSSI
