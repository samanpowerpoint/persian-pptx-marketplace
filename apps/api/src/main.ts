import "reflect-metadata";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Logger } from "nestjs-pino";
import helmet from "helmet";

import { AppModule } from "./app.module";
import { env } from "./config/env";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  // --- Security headers — SRS §6 "Security Misconfiguration" ---------------
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // No inline scripts, ever — SRS §6 XSS defense-in-depth.
          scriptSrc: ["'self'"],
          objectSrc: ["'none'"],
        },
      },
      hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
    }),
  );

  // --- CORS — locked to known origins, never a wildcard in production ------
  app.enableCors({
    origin: env.NODE_ENV === "production" ? [env.NEXT_PUBLIC_SITE_URL] : true,
    credentials: true,
  });

  // --- API versioning — /api/v1/... per SRS §5.1 ----------------------------
  app.setGlobalPrefix("api");
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  // --- Validation — reject unknown fields outright, SRS §5.2/§6 ------------
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  // --- OpenAPI/Swagger — SRS §5.5, auto-generated from the same decorators
  // that validate requests, so it can never silently drift from reality.
  const swaggerConfig = new DocumentBuilder()
    .setTitle("Persian PowerPoint Marketplace API")
    .setDescription("REST API — see docs/SRS.md for the full specification.")
    .setVersion("0.1.0")
    .addBearerAuth()
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, swaggerDocument);

  const port = process.env["PORT"] ?? 4000;
  await app.listen(port);
}

void bootstrap();
