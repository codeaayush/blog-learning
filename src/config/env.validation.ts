import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsOptional()
  @IsEnum(Environment)
  NODE_ENV?: Environment = Environment.Development;

  @IsNumber()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  DATABASE_HOST: string;

  @IsNumber()
  @Min(1)
  @Max(65535)
  DATABASE_PORT: number = 5432;

  @IsString()
  DATABASE_USER: string;

  @IsString()
  DATABASE_PASSWORD: string;

  @IsString()
  DATABASE_NAME: string;

  @IsOptional()
  @IsString()
  DATABASE_SSL?: string;

  /** Override TypeORM synchronize: 'true' | 'false'. Default: sync when NODE_ENV !== production */
  @IsOptional()
  @IsString()
  DATABASE_SYNC?: string;

  // TODO: [CODE REVIEW] REDIS_HOST is required even when USE_REDIS='false' - make it conditionally required
  @IsString()
  REDIS_HOST: string;

  @IsNumber()
  @Min(1)
  @Max(65535)
  REDIS_PORT: number = 6379;

  @IsOptional()
  @IsString()
  REDIS_PASSWORD?: string;

  @IsString()
  JWT_ACCESS_SECRET: string;

  @IsOptional()
  @IsString()
  JWT_REFRESH_SECRET?: string;

  @IsOptional()
  @IsNumber()
  @Min(60)
  @Max(86400)
  JWT_ACCESS_EXPIRES_SEC?: number = 900;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  JWT_REFRESH_EXPIRES_DAYS?: number = 7;

  @IsOptional()
  @IsString()
  CORS_ORIGIN?: string;

  /** 'true' | 'false' — when false, Redis is not used (in-memory cache, no BullMQ) */
  @IsOptional()
  @IsString()
  USE_REDIS?: string;

  /** 'true' | 'false' — when false, skip TypeORM and DB-backed modules. */
  @IsOptional()
  @IsString()
  USE_DATABASE?: string;
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '')
  );
}

/**
 * When not in production, fills missing DB/Redis/JWT vars so `npm run start:dev`
 * works without a `.env` file. Production still requires explicit configuration.
 */
function mergeDevelopmentDefaults(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...config };
  const prod = out.NODE_ENV === 'production';

  if (isEmpty(out.USE_DATABASE)) {
    out.USE_DATABASE = 'true';
  }
  if (isEmpty(out.USE_REDIS)) {
    const defaultUseRedis =
      prod || out.NODE_ENV === 'test' || process.env.CI === 'true';
    out.USE_REDIS = defaultUseRedis ? 'true' : 'false';
  }

  const useDatabase = out.USE_DATABASE !== 'false';
  const useRedis = out.USE_REDIS !== 'false';

  const requiredKeys = ['JWT_ACCESS_SECRET'] as string[];
  const devDefaults: Record<string, string> = {
    JWT_ACCESS_SECRET: 'development-only-jwt-secret-minimum-32-characters!',
  };

  if (useDatabase) {
    requiredKeys.push(
      'DATABASE_HOST',
      'DATABASE_USER',
      'DATABASE_PASSWORD',
      'DATABASE_NAME',
    );
    Object.assign(devDefaults, {
      DATABASE_HOST: 'localhost',
      DATABASE_USER: 'blog',
      DATABASE_PASSWORD: 'blog',
      DATABASE_NAME: 'blog',
    });
  }
  if (useRedis) {
    requiredKeys.push('REDIS_HOST');
    Object.assign(devDefaults, {
      REDIS_HOST: 'localhost',
    });
  }

  for (const key of requiredKeys) {
    if (!isEmpty(out[key])) continue;
    if (prod) {
      throw new Error(
        `[Config] Missing ${key}. Set environment variables or create a .env file from .env.example.`,
      );
    }
    out[key] = devDefaults[key];
  }

  if (isEmpty(out.DATABASE_PORT)) {
    out.DATABASE_PORT = 5432;
  }
  if (isEmpty(out.REDIS_PORT)) {
    out.REDIS_PORT = 6379;
  }
  if (isEmpty(out.PORT)) {
    out.PORT = 3000;
  }

  return out;
}

export function validateEnv(config: Record<string, unknown>) {
  const merged = mergeDevelopmentDefaults(config);
  const validated = plainToInstance(EnvironmentVariables, merged, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, {
    skipMissingProperties: false,
  });
  if (errors.length > 0) {
    throw new Error(
      `Invalid environment: ${errors.toString()}. Copy .env.example to .env and adjust values.`,
    );
  }
  return validated;
}
