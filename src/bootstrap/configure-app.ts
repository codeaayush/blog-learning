import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

export function configureHttpApp(app: INestApplication): void {
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalGuards(app.get(ThrottlerGuard), app.get(JwtAuthGuard));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Blog API')
    .setDescription('Production-ready modular blog platform')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // TODO: [CODE REVIEW] CORS is disabled when CORS_ORIGIN is not set - consider secure default (deny all or specific origins)
  const cors = process.env.CORS_ORIGIN;
  if (cors) {
    app.enableCors({ origin: cors.split(',').map((o) => o.trim()) });
  }
}
