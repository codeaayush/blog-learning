# Blog API (NestJS)

Production-oriented REST API for a blogging platform: JWT auth with refresh tokens, RBAC, blogs with cursor pagination, tags, nested comments, likes, bookmarks, Redis caching, BullMQ jobs, Swagger, API versioning, and health checks.

## Prerequisites

- **Node.js** 20+ (see `Dockerfile` for LTS alignment)
- **PostgreSQL** 16+ (for TypeORM; connect with DBeaver or any client)
- **Redis** 7+ — **optional for local development**. If Redis is not running, leave `USE_REDIS` unset (defaults to `false` outside production) or set `USE_REDIS=false` in `.env`. The API then uses an in-memory cache and skips BullMQ email queues.

### Without Docker on your machine

Use one of these:

1. **Install PostgreSQL and Redis locally** (Windows services, Linux packages, or cloud dev instances) and point `.env` at `localhost`.
2. **Podman Desktop** or **Rancher Desktop** can run the same `docker-compose.dev.yml` if you prefer containers without Docker Engine.
3. **`docker-compose.dev.yml`** in this repo only starts **Postgres + Redis**; you run the app with `npm run start:dev` on the host (when Docker/Podman is available elsewhere).

Full stack (API + DB + Redis) is in `docker-compose.yml` for environments where Docker Compose is available.

## Quick start

```bash
npm install
npm run start:dev
```

If you do **not** have a `.env` file, **development** defaults are applied (localhost Postgres/Redis, sample JWT secret). You still need **PostgreSQL** and **Redis** running at those addresses.

For anything other than local experimentation, copy and edit:

```bash
cp .env.example .env
```

- API base URL: `http://localhost:3000/api`
- Versioned routes: `/api/v1/...`
- Swagger: `http://localhost:3000/api/docs`

## Scripts

| Script            | Description                                      |
| ----------------- | ------------------------------------------------ |
| `npm run build`   | Compile to `dist/`                               |
| `npm run start:dev` | Dev server with watch                          |
| `npm run lint`    | ESLint                                           |
| `npm run test`    | Unit tests (Jest)                              |
| `npm run test:e2e` | E2E (needs Postgres + Redis running; see below) |

**E2E:** Loads defaults from `test/setup-e2e.ts` if env vars are missing. The app still **must** connect to PostgreSQL and Redis, so start databases first (e.g. `docker compose -f docker-compose.dev.yml up -d` if you use Compose). CI runs e2e with GitHub Actions service containers.

## Configuration

| Variable                  | Purpose                                      |
| ------------------------- | -------------------------------------------- |
| `DATABASE_*`              | PostgreSQL connection                        |
| `REDIS_*`                 | Cache + BullMQ                               |
| `JWT_ACCESS_SECRET`       | Signing key for access JWTs (long, random)   |
| `JWT_ACCESS_EXPIRES_SEC`  | Access token lifetime in seconds             |
| `JWT_REFRESH_EXPIRES_DAYS`| Opaque refresh token expiry (stored in DB)   |
| `DATABASE_SYNC`           | `'true'` / `'false'` — overrides TypeORM `synchronize` (default: sync when `NODE_ENV !== production`) |
| `USE_REDIS`               | `'true'` / `'false'` — `false` = no Redis (memory cache, no BullMQ). Default: `false` in dev, `true` in production / test / CI |
| `CORS_ORIGIN`             | Optional comma-separated allowed origins     |

## Folder structure & modules

| Path | Role |
| ---- | ---- |
| `src/main.ts` | Bootstrap; delegates HTTP setup to `bootstrap/configure-app.ts` |
| `src/bootstrap/` | Shared Swagger, validation pipe, global guards, CORS |
| `src/config/` | `env.validation.ts` — validated env with `class-validator` |
| `src/common/` | Cross-cutting: enums, decorators (`@Public`, `@Roles`, `@CurrentUser`), guards (`JwtAuthGuard`, `OptionalJwtAuthGuard`, `RolesGuard`), filters, interceptors, interfaces |
| `src/database/` | Reserved for migrations/seeds (TypeORM `autoLoadEntities` + `synchronize` in dev) |
| `src/utils/` | Helpers (e.g. `slugify`, cursor pagination) |
| `src/modules/users/` | User entity, refresh tokens, profile, admin user listing / role updates |
| `src/modules/auth/` | Register, login, refresh, logout; JWT strategy; event listeners enqueueing email jobs |
| `src/modules/blogs/` | Blog CRUD, cursor list, popular list (cached), likes, bookmarks |
| `src/modules/tags/` | Tag CRUD (admin); public list/search |
| `src/modules/comments/` | Nested comments under `blogs/:blogId/comments` |
| `src/modules/health/` | Terminus DB ping |
| `src/queue/` | BullMQ `email` queue processor (placeholder logging) |

**Flow:** Controllers → services → repositories (TypeORM), with DTOs validated by `class-validator` and `ValidationPipe`.

## Docker

- **`Dockerfile`**: multi-stage Node image; runs `node dist/main.js`.
- **`docker-compose.yml`**: Postgres + Redis + API (set `JWT_ACCESS_SECRET` in environment).
- **`docker-compose.dev.yml`**: Postgres + Redis only for local development without containerizing Node.

## CI

`.github/workflows/ci.yml` runs lint, build, unit tests, and e2e against Postgres and Redis service containers.

## Security notes

- Use strong `JWT_ACCESS_SECRET` in production; disable `DATABASE_SYNC` / `synchronize` and use migrations for schema changes.
- Refresh tokens are opaque, stored hashed (SHA-256); rotation on refresh.
- Global JWT guard with `@Public()` for open routes; `@Roles()` for RBAC (`admin`, `author`, `reader`).
