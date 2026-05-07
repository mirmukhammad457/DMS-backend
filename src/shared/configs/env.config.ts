import { z } from 'zod';

const envConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_TOKEN_SECRET: z.string().min(1, 'JWT_ACCESS_TOKEN_SECRET is required'),
  JWT_ACCESS_TOKEN_EXPIRES_IN: z.string().min(1, 'JWT_ACCESS_TOKEN_EXPIRES_IN is required'),
  REFRESH_TOKEN_EXPIRES_IN: z.coerce.number().int().positive(),
  CORS_ORIGIN: z.string().min(1, 'CORS_ORIGIN is required'),
  COOKIE_DOMAIN: z.string().min(1, 'COOKIE_DOMAIN is required'),
  SUPERADMIN_FIRST_NAME: z.string().min(1, 'SUPERADMIN_FIRST_NAME is required'),
  SUPERADMIN_LAST_NAME: z.string().min(1, 'SUPERADMIN_LAST_NAME is required'),
  SUPERADMIN_EMAIL: z.string().email('SUPERADMIN_EMAIL must be a valid email'),
  SUPERADMIN_PASSWORD: z.string().min(8, 'SUPERADMIN_PASSWORD must be at least 8 characters'),
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'TELEGRAM_BOT_TOKEN is required'),
});

export type EnvConfig = z.infer<typeof envConfigSchema>;

export function validateEnv(config: unknown): EnvConfig {
  const parsedConfig = envConfigSchema.safeParse(config);

  if (!parsedConfig.success) {
    const errors = parsedConfig.error.errors.map((error) => ({
      field: error.path.join('.'),
      message: error.message,
    }));

    throw new Error(`Config validation error: ${JSON.stringify(errors)}`);
  }

  return parsedConfig.data;
}
