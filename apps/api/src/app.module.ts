import { Module } from "@nestjs/common";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { LoggerModule } from "nestjs-pino";
import type { Options } from "pino-http";

import { env } from "./config/env";
import { HealthModule } from "./health/health.module";

/**
 * `pino-http`'s actual installed declarations (v10.5.0) export `Options`
 * as a named interface — `export interface Options<IM, SR, CustomLevels>
 * extends pino.LoggerOptions`, all three generics defaulted — not a
 * namespace merged onto the `pinoHttp` function. This is confirmed
 * directly from the installed `.d.ts`, not inferred. `nestjs-pino`'s own
 * `Params.pinoHttp` field type is `Options | DestinationStream |
 * [Options, DestinationStream]`, so a plain `Options`-typed object is
 * exactly one valid member of that union.
 */
const pinoHttpOptions: Options = {
  level: env.LOG_LEVEL,
  // Redact anything that could leak a secret or PII into logs —
  // SRS §6 "Sensitive Data Exposure" / §20.
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body.password",
      "req.body.passwordHash",
      "req.body.token",
    ],
    remove: true,
  },
  // `transport` is an optional property, and with `exactOptionalPropertyTypes`
  // (set in packages/config/base.tsconfig.json) an optional property means
  // "present with a real value, or omitted" — never "present with the value
  // `undefined`". Spreading a conditional object, rather than assigning
  // `transport: ... ? {...} : undefined`, means the key is genuinely absent
  // in production instead of present-but-undefined, which is both what the
  // type system requires and what we actually mean.
  ...(env.NODE_ENV === "development" ? { transport: { target: "pino-pretty" } } : {}),
};

@Module({
  imports: [
    LoggerModule.forRoot({ pinoHttp: pinoHttpOptions }),
    ThrottlerModule.forRoot([
      {
        ttl: env.RATE_LIMIT_DEFAULT_TTL_SECONDS * 1000,
        limit: env.RATE_LIMIT_DEFAULT_MAX,
      },
    ]),
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
