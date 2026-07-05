import { NestFactory, Reflector } from '@nestjs/core';
import {
  ClassSerializerInterceptor,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Securite
  app.use(helmet());
  app.enableCors({ origin: true, credentials: true });

  // Prefixe global
  app.setGlobalPrefix('api', { exclude: ['health', 'metrics'] });

  // Validation globale via class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Serialisation (masque les champs @Exclude comme password)
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  // Documentation Swagger / OpenAPI
  const config = new DocumentBuilder()
    .setTitle('API Reservation de Salles')
    .setDescription(
      'API REST securisee (JWT + RBAC) pour la gestion de reservation de salles. Projet Licence 2 GI.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentification')
    .addTag('Salles')
    .addTag('Reservations')
    .addTag('Utilisateurs')
    .addTag('API externe - Conversion devises')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API demarree sur http://localhost:${port}`);
  console.log(`Documentation Swagger: http://localhost:${port}/api/docs`);
}
bootstrap();
