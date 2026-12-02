import { z } from 'zod';

const envSchema = z.object({
  EULERPOOL_MCP_URL: z.string().default('http://127.0.0.1:5001/mcp'),

  LLM_API_KEY: z.string().default(''),
  LLM_MODEL: z.string().min(1),

  OPENAI_COMPATIBLE_BASE_URL: z.string().min(1),

  OPEN_ROUTER_API_KEY: z.string().default(''),
  OPEN_ROUTER_LLM_TEXT: z.string().min(1).default('mistralai/mistral-nemo'),

  PORT: z.coerce.number().int().default(3000),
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
