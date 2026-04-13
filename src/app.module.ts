import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { CacheModule } from '@nestjs/cache-manager';
// import { BullModule } from '@nestjs/bullmq';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
// import { redisStore } from 'cache-manager-redis-yet';
import { validateEnv } from './config/env.validation';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { TagsModule } from './modules/tags/tags.module';
import { CommentsModule } from './modules/comments/comments.module';
import { HealthModule } from './modules/health/health.module';
// import { EmailProcessor } from './queue/email.processor';
// import { EmailNotificationListener } from './modules/auth/listeners/email-notification.listener';
// import { useRedis } from './load-env';

// Redis / BullMQ (commented out — use in-memory cache only; no email queue)
// const bullImports = useRedis()
//   ? [
//       BullModule.forRootAsync({
//         imports: [ConfigModule],
//         inject: [ConfigService],
//         useFactory: (config: ConfigService) => ({
//           connection: {
//             host: config.getOrThrow<string>('REDIS_HOST'),
//             port: config.getOrThrow<number>('REDIS_PORT'),
//             password: config.get<string>('REDIS_PASSWORD') || undefined,
//           },
//         }),
//       }),
//       BullModule.registerQueue({ name: 'email' }),
//     ]
//   : [];
const bullImports: never[] = [];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validate: validateEnv,
    }),
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transports: [
          new winston.transports.Console({
            format: winston.format.combine(
              winston.format.timestamp(),
              winston.format.ms(),
              winston.format.json(),
            ),
            level: config.get('NODE_ENV') === 'production' ? 'info' : 'debug',
          }),
        ],
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.getOrThrow<string>('DATABASE_HOST'),
        port: config.getOrThrow<number>('DATABASE_PORT'),
        username: config.getOrThrow<string>('DATABASE_USER'),
        password: config.getOrThrow<string>('DATABASE_PASSWORD'),
        database: config.getOrThrow<string>('DATABASE_NAME'),
        ssl:
          config.get('DATABASE_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
        autoLoadEntities: true,
        synchronize:
          config.get<string>('DATABASE_SYNC') === 'true'
            ? true
            : config.get<string>('DATABASE_SYNC') === 'false'
              ? false
              : config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      // imports/inject were only needed for redisStore + REDIS_* env (see commented block below)
      // imports: [ConfigModule],
      // inject: [ConfigService],
      useFactory: async () => {
        // Redis-backed cache (commented out)
        // useFactory: async (config: ConfigService) => {
        //   if (config.get<string>('USE_REDIS') === 'false') {
        //     return { ttl: 120_000 };
        //   }
        //   const store = await redisStore({
        //     socket: {
        //       host: config.getOrThrow<string>('REDIS_HOST'),
        //       port: config.getOrThrow<number>('REDIS_PORT'),
        //     },
        //     password: config.get<string>('REDIS_PASSWORD') || undefined,
        //   });
        //   return { store, ttl: 120_000 };
        // },
        return { ttl: 120_000 };
      },
    }),
    ...bullImports,
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    EventEmitterModule.forRoot(),
    UsersModule,
    AuthModule,
    BlogsModule,
    TagsModule,
    CommentsModule,
    HealthModule,
  ],
  providers: [
    // ...(useRedis() ? [EmailProcessor, EmailNotificationListener] : []),
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
