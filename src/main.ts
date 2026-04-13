import './load-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureHttpApp } from './bootstrap/configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  configureHttpApp(app);

  // TODO: [CODE REVIEW] Add graceful shutdown handling for SIGTERM/SIGINT signals
  // TODO: [CODE REVIEW] Add startup logging with port number for better observability
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
void bootstrap();
