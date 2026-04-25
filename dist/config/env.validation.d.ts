declare enum Environment {
    Development = "development",
    Production = "production",
    Test = "test"
}
declare class EnvironmentVariables {
    NODE_ENV?: Environment;
    PORT: number;
    DATABASE_HOST: string;
    DATABASE_PORT: number;
    DATABASE_USER: string;
    DATABASE_PASSWORD: string;
    DATABASE_NAME: string;
    DATABASE_SSL?: string;
    DATABASE_SYNC?: string;
    REDIS_HOST: string;
    REDIS_PORT: number;
    REDIS_PASSWORD?: string;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET?: string;
    JWT_ACCESS_EXPIRES_SEC?: number;
    JWT_REFRESH_EXPIRES_DAYS?: number;
    CORS_ORIGIN?: string;
    USE_REDIS?: string;
    USE_DATABASE?: string;
}
export declare function validateEnv(config: Record<string, unknown>): EnvironmentVariables;
export {};
