"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const throttler_1 = require("@nestjs/throttler");
const event_emitter_1 = require("@nestjs/event-emitter");
const cache_manager_1 = require("@nestjs/cache-manager");
const nest_winston_1 = require("nest-winston");
const winston = __importStar(require("winston"));
const load_env_1 = require("./load-env");
const env_validation_1 = require("./config/env.validation");
const all_exceptions_filter_1 = require("./common/filters/all-exceptions.filter");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const users_module_1 = require("./modules/users/users.module");
const auth_module_1 = require("./modules/auth/auth.module");
const blogs_module_1 = require("./modules/blogs/blogs.module");
const tags_module_1 = require("./modules/tags/tags.module");
const comments_module_1 = require("./modules/comments/comments.module");
const health_module_1 = require("./modules/health/health.module");
const bullImports = [];
const databaseEnabled = (0, load_env_1.useDatabase)();
const databaseImports = databaseEnabled
    ? [
        typeorm_1.TypeOrmModule.forRootAsync({
            imports: [config_1.ConfigModule],
            inject: [config_1.ConfigService],
            useFactory: (config) => ({
                type: 'mysql',
                host: config.getOrThrow('DATABASE_HOST'),
                port: config.getOrThrow('DATABASE_PORT'),
                username: config.getOrThrow('DATABASE_USER'),
                password: config.getOrThrow('DATABASE_PASSWORD'),
                database: config.getOrThrow('DATABASE_NAME'),
                ssl: config.get('DATABASE_SSL') === 'true'
                    ? { rejectUnauthorized: false }
                    : false,
                autoLoadEntities: true,
                synchronize: config.get('DATABASE_SYNC') === 'true'
                    ? true
                    : config.get('DATABASE_SYNC') === 'false'
                        ? false
                        : config.get('NODE_ENV') !== 'production',
                logging: config.get('NODE_ENV') === 'development',
            }),
        }),
        users_module_1.UsersModule,
        auth_module_1.AuthModule,
        blogs_module_1.BlogsModule,
        tags_module_1.TagsModule,
        comments_module_1.CommentsModule,
    ]
    : [];
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env.local', '.env'],
                validate: env_validation_1.validateEnv,
            }),
            nest_winston_1.WinstonModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    transports: [
                        new winston.transports.Console({
                            format: winston.format.combine(winston.format.timestamp(), winston.format.ms(), winston.format.json()),
                            level: config.get('NODE_ENV') === 'production' ? 'info' : 'debug',
                        }),
                    ],
                }),
            }),
            cache_manager_1.CacheModule.registerAsync({
                isGlobal: true,
                useFactory: async () => {
                    return { ttl: 120_000 };
                },
            }),
            ...bullImports,
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60_000,
                    limit: 100,
                },
            ]),
            event_emitter_1.EventEmitterModule.forRoot(),
            ...databaseImports,
            health_module_1.HealthModule,
        ],
        providers: [
            throttler_1.ThrottlerGuard,
            jwt_auth_guard_1.JwtAuthGuard,
            { provide: core_1.APP_FILTER, useClass: all_exceptions_filter_1.AllExceptionsFilter },
            { provide: core_1.APP_INTERCEPTOR, useClass: logging_interceptor_1.LoggingInterceptor },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map