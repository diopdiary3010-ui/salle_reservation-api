# API REST — Réservation de Salles

API REST sécurisée développée avec **NestJS 11** et **TypeORM** pour la gestion de réservation de salles. Backend du projet réalisé dans le module Frontend.

> Examen Final : API REST — M. SOUMARE — Licence 2 GI — 2025/2026

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Stack technique](#stack-technique)
3. [Architecture](#architecture)
4. [Modèle de données](#modèle-de-données)
5. [Installation](#installation)
6. [Lancement avec Docker](#lancement-avec-docker)
7. [Documentation des endpoints](#documentation-des-endpoints)
8. [Authentification & rôles](#authentification--rôles)
9. [API externe](#api-externe)
10. [Tests](#tests)
11. [CI/CD](#cicd)
12. [Monitoring](#monitoring)

---

## Fonctionnalités

- **CRUD complet** sur trois ressources : utilisateurs, salles, réservations.
- **Authentification JWT** (access token + refresh token).
- **Autorisation par rôles (RBAC)** : `admin` et `user`, via guards et décorateurs.
- **Validation des données** avec DTO + `class-validator`.
- **Gestion anti-conflit** : impossible de réserver une salle déjà occupée sur un créneau.
- **Consommation d'une API externe** : conversion du prix d'une salle en devises (ExchangeRate API).
- **Gestion uniforme des erreurs** et des codes HTTP.
- **Documentation interactive Swagger** sur `/api/docs`.

### Bonus implémentés

- **Redis** : cache des taux de change.
- **Prometheus + Grafana** : métriques et tableaux de bord.
- **Pipeline CI/CD** : GitHub Actions (lint, build, tests unitaires + E2E, build Docker).
- **Tests unitaires + End-to-End**.
- **Dockerisation** : `Dockerfile` multi-stage + `docker-compose` (API, Postgres, Redis, Prometheus, Grafana).
- **Sécurité** : Helmet, rate limiting (throttler), hash bcrypt.

---

## Stack technique

| Domaine | Technologie |
|---|---|
| Framework | NestJS 11 |
| Langage | TypeScript |
| ORM | TypeORM |
| Base de données | PostgreSQL 16 |
| Authentification | JWT (Passport) |
| Cache | Redis |
| Documentation | Swagger / OpenAPI |
| Tests | Jest + Supertest |
| Monitoring | Prometheus + Grafana |
| Conteneurisation | Docker + Docker Compose |

---

## Architecture

Architecture **modulaire** : chaque ressource est isolée dans son module (controller / service / DTO / entité).

```
src/
├── auth/              # JWT, stratégies, guards, décorateurs (Roles, Public, CurrentUser)
├── users/             # Gestion des utilisateurs (admin)
├── rooms/             # Gestion des salles
├── reservations/      # Gestion des réservations (logique anti-conflit)
├── external/          # Intégration ExchangeRate API + cache Redis
├── health/            # Health check (base de données)
├── common/            # Enums, filtres d'exception, intercepteurs
├── app.module.ts      # Module racine (TypeORM, Redis, Throttler, Prometheus)
├── app.metrics.controller.ts  # Endpoint /metrics (Prometheus)
└── main.ts            # Bootstrap (Swagger, validation, sécurité)
```

**Patterns NestJS utilisés** : Dependency Injection, Guards (JWT + Roles), Interceptors (transformation des réponses, logging), Exception Filters (gestion centralisée des erreurs), Pipes (validation).

---

## Modèle de données

```
User (1) ───< (N) Reservation (N) >─── (1) Room
```

**User** : `id`, `fullName`, `email` (unique), `password` (hashé), `role`, timestamps.
**Room** : `id`, `name`, `location`, `capacity`, `hourlyPrice`, `isAvailable`, timestamps.
**Reservation** : `id`, `startTime`, `endTime`, `status` (pending/confirmed/cancelled), `purpose`, `userId`, `roomId`, timestamps.

---

## Installation

### Prérequis

- Node.js 22+
- PostgreSQL 16 et Redis (ou Docker)

### Étapes

```bash
# 1. Cloner le dépôt
git clone <url-du-repo> && cd salle-reservation-api

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# puis éditer .env (identifiants DB, secrets JWT, clé ExchangeRate)

# 4. Lancer en développement
npm run start:dev
```

API : `http://localhost:3000/api`
Swagger : `http://localhost:3000/api/docs`

---

## Lancement avec Docker

Tout l'environnement (API + PostgreSQL + Redis + Prometheus + Grafana) en une commande :

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 (admin / admin) |

---

## Documentation des endpoints

### Authentification — `/api/auth`

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Inscription |
| POST | `/auth/login` | Public | Connexion (retourne le JWT) |
| GET | `/auth/profile` | Authentifié | Profil courant |

### Salles — `/api/rooms`

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/rooms` | Public | Liste des salles |
| GET | `/rooms/:id` | Public | Détail d'une salle |
| POST | `/rooms` | Admin | Créer une salle |
| PATCH | `/rooms/:id` | Admin | Modifier une salle |
| DELETE | `/rooms/:id` | Admin | Supprimer une salle |

### Réservations — `/api/reservations`

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/reservations` | Authentifié | Créer une réservation |
| GET | `/reservations` | Admin | Toutes les réservations |
| GET | `/reservations/me` | Authentifié | Mes réservations |
| GET | `/reservations/:id` | Authentifié | Détail |
| PATCH | `/reservations/:id` | Propriétaire/Admin | Modifier |
| PATCH | `/reservations/:id/cancel` | Propriétaire/Admin | Annuler |
| DELETE | `/reservations/:id` | Propriétaire/Admin | Supprimer |

### Utilisateurs — `/api/users` (Admin uniquement)

CRUD complet réservé aux administrateurs.

### Conversion devises — `/api/exchange`

| Méthode | Route | Description |
|---|---|---|
| GET | `/exchange/convert?amount=15000&from=XOF&to=EUR` | Convertit un montant |

### Santé & métriques

| Route | Description |
|---|---|
| `/health` | État de l'API et de la base |
| `/metrics` | Métriques Prometheus |

---

## Authentification & rôles

1. S'inscrire ou se connecter pour obtenir un `accessToken`.
2. Envoyer le token dans l'en-tête : `Authorization: Bearer <token>`.

Deux rôles :
- **`user`** : gère ses propres réservations, consulte les salles.
- **`admin`** : accès total (gestion des salles, des utilisateurs, de toutes les réservations).

L'autorisation repose sur un `JwtAuthGuard` global (toutes les routes protégées par défaut, sauf celles marquées `@Public()`) et un `RolesGuard` pour le contrôle fin par rôle.

---

## API externe

Intégration de **ExchangeRate-API** pour convertir le prix horaire d'une salle (en XOF) vers d'autres devises — utile pour un tableau de bord multi-devises côté frontend. Les taux sont mis en cache dans Redis (1h) pour limiter les appels réseau.

Obtenir une clé gratuite sur https://www.exchangerate-api.com/ et la renseigner dans `.env` (`EXCHANGE_RATE_API_KEY`).

---

## Tests

```bash
npm test          # tests unitaires
npm run test:cov  # avec couverture
npm run test:e2e  # tests End-to-End (nécessite Postgres + Redis)
```

Couverture : services métier (réservations avec anti-conflit, salles, authentification) en unitaire ; parcours complet inscription → création de salle → réservation en E2E.

> **Portabilité base de données** — Les entités utilisent les types natifs PostgreSQL (`timestamptz`, `enum`) en production. Pour permettre des tests rapides sans serveur (SQLite/sql.js), définir `DB_TYPE=sqljs` bascule automatiquement vers des types portables (`datetime`, `varchar`), la validation des valeurs restant assurée par les DTO. Voir `src/common/db-types.ts`.

---

## CI/CD

Pipeline GitHub Actions (`.github/workflows/ci.yml`) déclenché sur `push` et `pull_request` :

1. Installation des dépendances.
2. Lint + build.
3. Tests unitaires.
4. Tests E2E (avec services PostgreSQL et Redis).
5. Build de l'image Docker (sur `main`).

---

## Monitoring

- **Prometheus** scrape l'endpoint `/metrics` de l'API.
- **Grafana** est préprovisionné avec une source de données Prometheus et un dashboard (requêtes HTTP/s, mémoire heap Node.js).

---

## Git Flow

Branches : `main` (production), `develop` (intégration), `feature/*` (fonctionnalités).
Commits clairs et significatifs suivant la convention `type: description`.

---

## Auteur

Projet académique — Licence 2 GI — Module API REST.
