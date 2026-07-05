# Fiche technique — Démarrage du projet

## API REST — Réservation de Salles (NestJS)

> Examen Final : API REST — M. SOUMARE — Licence 2 GI — 2025/2026
> Document de prise en main rapide, de l'installation à la soutenance.

---

## 0. Prérequis à installer

| Outil | Version | Vérifier avec |
|---|---|---|
| Node.js | 22+ | `node --version` |
| npm | 10+ | `npm --version` |
| Docker + Docker Compose | récent | `docker --version` |
| Git | récent | `git --version` |

---

## 1. Démarrage

### Voie A — Avec Docker (recommandé)

Tout l'environnement (API + PostgreSQL + Redis + Prometheus + Grafana) en une commande.

```bash
# 1. Décompresser le projet et entrer dedans
unzip salle-reservation-api.zip -d salle-reservation-api
cd salle-reservation-api

# 2. Créer le fichier d'environnement
cp .env.example .env

# 3. Éditer .env : renseigner au minimum EXCHANGE_RATE_API_KEY
#    (clé gratuite sur https://www.exchangerate-api.com/)
nano .env

# 4. Tout lancer
docker compose up --build
```

Services disponibles une fois lancé :

| Service | URL |
|---|---|
| API | http://localhost:3000/api |
| Swagger (documentation) | http://localhost:3000/api/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 (admin / admin) |
| Health check | http://localhost:3000/health |

### Voie B — En développement local

Pour coder, avec rechargement automatique.

```bash
cd salle-reservation-api

# 1. Installer les dépendances
npm install

# 2. Configurer l'environnement
cp .env.example .env
nano .env   # renseigner DB, JWT_SECRET, EXCHANGE_RATE_API_KEY

# 3. Lancer seulement la base et Redis via Docker
docker compose up postgres redis -d

# 4. Lancer l'API en mode watch
npm run start:dev
```

---

## 2. Remplir la base avec des données de démo

Une fois l'API démarrée, dans un autre terminal :

```bash
npm run seed
```

Crée les comptes suivants (indispensable pour la soutenance) :

| Compte | Email | Mot de passe | Rôle |
|---|---|---|---|
| Admin | `admin@salle.com` | `Admin1234` | admin |
| User | `user@salle.com` | `User1234` | user |

Plus 3 salles de démonstration.

---

## 3. Tester l'API

### Via Swagger (le plus simple)

1. Ouvrir http://localhost:3000/api/docs
2. `POST /auth/login` avec `admin@salle.com` / `Admin1234`
3. Copier le `accessToken` de la réponse
4. Cliquer **Authorize** (en haut à droite), coller le token
5. Toutes les routes protégées sont maintenant testables

### Via les tests automatisés

```bash
npm test          # tests unitaires (12 tests)
npm run test:e2e  # tests end-to-end (Postgres + Redis requis)
```

---

## 4. Commandes utiles (mémo)

| Commande | Effet |
|---|---|
| `npm run start:dev` | Dév avec rechargement auto |
| `npm run build` | Compiler pour la production |
| `npm run start:prod` | Lancer la version compilée |
| `npm test` | Tests unitaires |
| `npm run test:e2e` | Tests end-to-end |
| `npm run seed` | Données de démo |
| `docker compose up --build` | Tout lancer |
| `docker compose down` | Tout arrêter |
| `docker compose down -v` | Tout arrêter + effacer la base |

---

## 5. Variables d'environnement (`.env`)

| Variable | Rôle | Obligatoire |
|---|---|---|
| `DB_HOST` / `DB_PORT` / `DB_USERNAME` / `DB_PASSWORD` / `DB_NAME` | Connexion PostgreSQL | Oui |
| `JWT_SECRET` | Signature des tokens (min 32 caractères) | Oui |
| `JWT_REFRESH_SECRET` | Signature du refresh token | Oui |
| `REDIS_HOST` / `REDIS_PORT` | Connexion Redis | Oui |
| `EXCHANGE_RATE_API_KEY` | Clé API externe | Oui (pour `/exchange`) |

---

## 6. Principaux endpoints

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Inscription |
| POST | `/api/auth/login` | Public | Connexion (retourne le JWT) |
| GET | `/api/rooms` | Public | Liste des salles |
| POST | `/api/rooms` | Admin | Créer une salle |
| POST | `/api/reservations` | Authentifié | Créer une réservation |
| GET | `/api/reservations/me` | Authentifié | Mes réservations |
| GET | `/api/users` | Admin | Liste des utilisateurs |
| GET | `/api/exchange/convert` | Authentifié | Conversion de devises |

Documentation complète et interactive : `/api/docs`.

---

## 7. Checklist avant de rendre

- [ ] Pousser le projet sur GitHub en **public** (voir section Git Flow ci-dessous)
- [ ] Obtenir et renseigner la clé ExchangeRate dans `.env`
- [ ] Connecter le frontend du module Frontend à l'API
- [ ] Mettre à jour le dépôt GitHub du frontend
- [ ] (Bonus) Déployer sur un serveur gratuit (Render, Railway…)
- [ ] Lancer `npm run test:e2e` une fois sur l'environnement réel
- [ ] Préparer la démo (lancer `npm run seed` au préalable)

---

## 8. Initialisation Git Flow

```bash
git init
git branch -M main

git add package.json package-lock.json tsconfig*.json nest-cli.json .gitignore .env.example .prettierrc eslint.config.mjs
git commit -m "chore: initialisation du projet NestJS et configuration de base"

git add src/main.ts src/app.module.ts src/app.metrics.controller.ts src/common/
git commit -m "feat: bootstrap, module racine, filtres et intercepteurs communs"

git add src/auth/ src/users/
git commit -m "feat(auth): authentification JWT, RBAC et gestion des utilisateurs"

git add src/rooms/
git commit -m "feat(rooms): CRUD des salles avec routes publiques et admin"

git add src/reservations/
git commit -m "feat(reservations): CRUD des reservations avec gestion anti-conflit"

git add src/external/ src/health/
git commit -m "feat(external): integration ExchangeRate avec cache Redis et health check"

git add test/ $(find src -name '*.spec.ts')
git commit -m "test: tests unitaires et end-to-end"

git add Dockerfile .dockerignore docker-compose.yml monitoring/ .github/
git commit -m "ci: dockerisation, monitoring Prometheus/Grafana et pipeline CI/CD"

git add src/seed.ts README.md FICHE_TECHNIQUE.md
git commit -m "docs: documentation, script de seed et finalisation"

git branch develop

# Connexion au dépôt distant (créer un dépôt vide et public sur GitHub)
git remote add origin https://github.com/<ton-user>/salle-reservation-api.git
git push -u origin main
git push -u origin develop
```

---

## 9. Déroulé suggéré pour la soutenance

Ordre recommandé pour une démonstration fluide et convaincante :

1. **Présenter l'architecture** — montrer la structure modulaire dans `src/` (un module par ressource : auth, users, rooms, reservations). Expliquer la séparation controller / service / DTO / entité.

2. **Lancer l'environnement** — `docker compose up` puis `npm run seed`. Insister sur le fait que toute l'infra (base, cache, monitoring) démarre en une commande.

3. **Montrer Swagger** — ouvrir `/api/docs`, souligner que chaque endpoint est documenté.

4. **Démontrer l'authentification** — se connecter en admin, récupérer le token, cliquer Authorize.

5. **Démontrer le RBAC (point fort)** — se connecter en `user`, tenter `POST /rooms` ou `GET /users` → montrer le **403 Forbidden**. C'est la preuve concrète que l'autorisation par rôle fonctionne.

6. **Démontrer la validation** — envoyer une salle avec `capacity: -5` → montrer le **400 Bad Request** renvoyé par les DTO.

7. **Démontrer la logique métier** — créer une réservation, puis tenter une seconde réservation sur le même créneau et la même salle → montrer le **400** anti-conflit. C'est ce qui distingue une vraie API métier d'un simple CRUD.

8. **Montrer l'API externe** — `GET /exchange/convert?amount=15000&from=XOF&to=EUR` → conversion du prix d'une salle.

9. **Montrer les bonus** — ouvrir Grafana (tableau de bord des métriques), montrer le fichier de pipeline CI/CD (`.github/workflows/ci.yml`), lancer `npm test` en direct.

10. **Montrer le frontend connecté** — faire une action depuis l'interface (login, réservation) et montrer qu'elle se répercute via l'API.

### Questions probables du jury et réponses

- *« Pourquoi NestJS ? »* — Architecture modulaire imposée, injection de dépendances, guards/interceptors natifs, TypeScript de bout en bout : adapté aux projets maintenables en équipe.
- *« Comment sécurisez-vous les mots de passe ? »* — Hachés avec bcrypt avant stockage, jamais renvoyés (champ exclu de la sérialisation).
- *« Que se passe-t-il si deux personnes réservent en même temps ? »* — Une vérification anti-conflit en base rejette tout créneau qui en chevauche un autre non annulé.
- *« Différence entre 401 et 403 ? »* — 401 = non authentifié (pas de token / token invalide) ; 403 = authentifié mais rôle insuffisant.
- *« Comment passez-vous en production ? »* — `DB_SYNCHRONIZE=false` + migrations TypeORM, secrets JWT robustes, CORS restreint à l'URL du frontend, image Docker déployée.
