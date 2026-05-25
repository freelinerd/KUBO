import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { z } from 'zod';

import { AuthModule } from './application/auth/auth.module';
import { OcrModule } from './application/ocr/ocr.module';
import { OrganizationsModule } from './application/organizations/organizations.module';
import { PurchasesModule } from './application/purchases/purchases.module';
import { SyncModule } from './application/sync/sync.module';
import { KuboCoreModule } from './core/kubo/kubo-core.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { StoreCorporateBenefitsModule } from './modules/store/corporate-benefits/store-corporate-benefits.module';
import { HealthModule } from './shared/health/health.module';

const booleanFromEnv = z.preprocess((value) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }

  return value;
}, z.boolean());

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'staging', 'production'])
    .default('development'),
  APP_NAME: z.string().min(1).default('Kubo POS API'),
  APP_PORT: z.coerce.number().int().positive().default(3000),
  API_PREFIX: z.string().min(1).default('api/v1'),
  APP_TIMEZONE: z.string().min(1).default('America/Santo_Domingo'),
  CORS_ORIGINS: z.string().optional(),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url().optional(),
  SHADOW_DATABASE_URL: z.string().url().optional(),
  REDIS_URL: z.string().url(),
  REDIS_TLS: booleanFromEnv.default(false),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(86400),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().min(1).default('15m'),
  JWT_REFRESH_TTL: z.string().min(1).default('7d'),
  PASSWORD_PEPPER: z.string().min(32),
  DGII_ENVIRONMENT: z.enum(['staging', 'production']).default('staging'),
  DGII_REPORT_TIMEZONE: z.string().min(1).default('America/Santo_Domingo'),
  DGII_DEFAULT_ITBIS_RATE: z.coerce.number().min(0).max(100).default(18),
  DGII_EXPORT_ENCODING: z.string().min(1).default('windows-1252'),
  DGII_EXPORT_DELIMITER: z.string().min(1).default('|'),
  SYNC_BATCH_SIZE: z.coerce.number().int().positive().default(500),
  SYNC_MAX_RETRIES: z.coerce.number().int().min(0).default(5),
  SYNC_CONFLICT_STRATEGY: z
    .enum(['SERVER_REVIEW', 'SERVER_WINS', 'CLIENT_WINS'])
    .default('SERVER_REVIEW'),
  POS_DEVICE_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(90),
  OCR_PROVIDER: z.enum(['openai']).default('openai'),
  OCR_MODEL: z.string().min(1).default('gpt-4.1-mini'),
  OCR_MAX_FILE_MB: z.coerce.number().int().positive().default(10),
  OPENAI_API_KEY: z.string().min(1),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_PATH: z.string().min(1).default('./storage'),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  TUNNEL_REQUIRED: booleanFromEnv.default(false),
  TUNNEL_PROVIDER: z.string().optional(),
  TUNNEL_ENDPOINT: z.string().optional(),
});

type EnvironmentVariables = z.infer<typeof environmentSchema>;

function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const result = environmentSchema.safeParse(config);

  if (!result.success) {
    throw new Error(`Invalid environment configuration: ${result.error.message}`);
  }

  return result.data;
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      validate: validateEnvironment,
    }),
    AuthModule,
    DatabaseModule,
    HealthModule,
    KuboCoreModule,
    OcrModule,
    OrganizationsModule,
    PurchasesModule,
    RedisModule,
    SyncModule,
    StoreCorporateBenefitsModule,
  ],
})
export class AppModule {}
