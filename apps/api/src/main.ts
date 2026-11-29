import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BigIntInterceptor } from './common/bigint.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  // BigInt و Decimal لا يصلحان لـ JSON مباشرة — نحوّلهما في طبقة واحدة
  app.useGlobalInterceptors(new BigIntInterceptor());

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
  console.log(`[api] يعمل على http://localhost:${port}/api`);
}

void bootstrap();
