"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = validateEnv;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
var Environment;
(function (Environment) {
    Environment["Development"] = "development";
    Environment["Production"] = "production";
    Environment["Test"] = "test";
})(Environment || (Environment = {}));
class EnvironmentVariables {
    NODE_ENV = Environment.Development;
    PORT = 3000;
    DATABASE_HOST;
    DATABASE_PORT = 5432;
    DATABASE_USER;
    DATABASE_PASSWORD;
    DATABASE_NAME;
    DATABASE_SSL;
    DATABASE_SYNC;
    REDIS_HOST;
    REDIS_PORT = 6379;
    REDIS_PASSWORD;
    JWT_ACCESS_SECRET;
    JWT_REFRESH_SECRET;
    JWT_ACCESS_EXPIRES_SEC = 900;
    JWT_REFRESH_EXPIRES_DAYS = 7;
    CORS_ORIGIN;
    USE_REDIS;
    USE_DATABASE;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(Environment),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "NODE_ENV", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(65535),
    __metadata("design:type", Number)
], EnvironmentVariables.prototype, "PORT", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_HOST", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(65535),
    __metadata("design:type", Number)
], EnvironmentVariables.prototype, "DATABASE_PORT", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_USER", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_PASSWORD", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_NAME", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_SSL", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "DATABASE_SYNC", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "REDIS_HOST", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(65535),
    __metadata("design:type", Number)
], EnvironmentVariables.prototype, "REDIS_PORT", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "REDIS_PASSWORD", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "JWT_ACCESS_SECRET", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "JWT_REFRESH_SECRET", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(60),
    (0, class_validator_1.Max)(86400),
    __metadata("design:type", Number)
], EnvironmentVariables.prototype, "JWT_ACCESS_EXPIRES_SEC", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(365),
    __metadata("design:type", Number)
], EnvironmentVariables.prototype, "JWT_REFRESH_EXPIRES_DAYS", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "CORS_ORIGIN", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "USE_REDIS", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EnvironmentVariables.prototype, "USE_DATABASE", void 0);
function isEmpty(value) {
    return (value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === ''));
}
function mergeDevelopmentDefaults(config) {
    const out = { ...config };
    const prod = out.NODE_ENV === 'production';
    if (isEmpty(out.USE_DATABASE)) {
        out.USE_DATABASE = 'true';
    }
    if (isEmpty(out.USE_REDIS)) {
        const defaultUseRedis = prod || out.NODE_ENV === 'test' || process.env.CI === 'true';
        out.USE_REDIS = defaultUseRedis ? 'true' : 'false';
    }
    const useDatabase = out.USE_DATABASE !== 'false';
    const useRedis = out.USE_REDIS !== 'false';
    const requiredKeys = ['JWT_ACCESS_SECRET'];
    const devDefaults = {
        JWT_ACCESS_SECRET: 'development-only-jwt-secret-minimum-32-characters!',
    };
    if (useDatabase) {
        requiredKeys.push('DATABASE_HOST', 'DATABASE_USER', 'DATABASE_PASSWORD', 'DATABASE_NAME');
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
        if (!isEmpty(out[key]))
            continue;
        if (prod) {
            throw new Error(`[Config] Missing ${key}. Set environment variables or create a .env file from .env.example.`);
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
function validateEnv(config) {
    const merged = mergeDevelopmentDefaults(config);
    const validated = (0, class_transformer_1.plainToInstance)(EnvironmentVariables, merged, {
        enableImplicitConversion: true,
    });
    const errors = (0, class_validator_1.validateSync)(validated, {
        skipMissingProperties: false,
    });
    if (errors.length > 0) {
        throw new Error(`Invalid environment: ${errors.toString()}. Copy .env.example to .env and adjust values.`);
    }
    return validated;
}
//# sourceMappingURL=env.validation.js.map