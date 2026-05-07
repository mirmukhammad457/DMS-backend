import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { type EnvConfig } from './shared/configs/env.config';
import { ValidationConfig } from './shared/configs/validation.config';
import { Logger } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { PrismaExceptionFilter } from './shared/filters/prisma-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService<EnvConfig>);
  const httpAdapterHost = app.get(HttpAdapterHost);

  app.enableCors({
    origin: configService
      .get<string>('CORS_ORIGIN', { infer: true })
      ?.split(',')
      .map((origin) => origin.trim()),
    credentials: true,
  });
  app.use(cookieParser());
  app.useGlobalPipes(ValidationConfig);
  app.useGlobalFilters(new GlobalExceptionFilter(httpAdapterHost), new PrismaExceptionFilter());

  const port = configService.get<number>('PORT') ?? 3000;

  const swaggerConfig = new DocumentBuilder()
    .setTitle('DMS API')
    .setDescription('Superadmin Auth, Users, Clinics')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'access-token')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  await app.listen(port, () => {
    Logger.log(`ENV: ${configService.get<string>('NODE_ENV')} PORT: ${port}`, 'Bootstrap');
  });
}

void bootstrap();
