import { z } from 'zod';

const envSchema = z.object({
  APPLICATION_BASE_URL: z.string().default(''),

  QUANT_ENGINE_GRPC_URL: z.string().default(''),

  LLM_PROVIDER_API_KEY: z.string().default(''),
  LLM_PROVIDER_MODEL: z.string().min(1),
  LLM_PROVIDER_BASE_URL: z.string().default(''),

  PORT: z.coerce.number().int().default(3062),
});

export type Env = z.infer<typeof envSchema>;


export const ENV = Symbol('ENV');

let validated: Env | null = null;

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  validated = parsed.data;
  return validated;
}


export function loadedEnv(): Env {
  if (validated === null) {
    throw new Error('Env read before ConfigModule.forRoot validated it');
  }
  return validated;
}
