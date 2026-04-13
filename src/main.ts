import './load-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureHttpApp } from './bootstrap/configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  configureHttpApp(app);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
void bootstrap();
