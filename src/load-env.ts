import { config } from 'dotenv';
import { existsSync } from 'fs';
import { resolve } from 'path';

for (const name of ['.env.local', '.env']) {
  const p = resolve(process.cwd(), name);
  if (existsSync(p)) {
    config({ path: p });
  }
}

const nodeEnv = process.env.NODE_ENV;
const useRedisByDefault =
  nodeEnv === 'production' || nodeEnv === 'test' || process.env.CI === 'true';

if (process.env.USE_REDIS === undefined || process.env.USE_REDIS === '') {
  process.env.USE_REDIS = useRedisByDefault ? 'true' : 'false';
}

/** When false, use in-memory cache and skip BullMQ (no Redis required). */
export function useRedis(): boolean {
  return process.env.USE_REDIS !== 'false';
}
