/**
 * Default env for e2e when not provided (e.g. local `npm run test:e2e`).
 * CI sets real values via workflow `env:`.
 * Runs before test files; keep in sync with `src/load-env.ts` expectations.
 */
process.env.NODE_ENV ??= 'test';
process.env.USE_REDIS ??= 'true';
process.env.DATABASE_HOST ??= 'localhost';
process.env.DATABASE_PORT ??= '5432';
process.env.DATABASE_USER ??= 'blog';
process.env.DATABASE_PASSWORD ??= 'blog';
process.env.DATABASE_NAME ??= 'blog';
process.env.REDIS_HOST ??= 'localhost';
process.env.REDIS_PORT ??= '6379';
process.env.JWT_ACCESS_SECRET ??= 'e2e-test-jwt-secret-minimum-32-characters';
process.env.JWT_ACCESS_EXPIRES_SEC ??= '900';
process.env.JWT_REFRESH_EXPIRES_DAYS ??= '7';
