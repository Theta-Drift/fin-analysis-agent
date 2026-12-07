import type { Observable } from 'rxjs';
import type { z } from 'zod';

export interface LlmProvider {
  modelFor?(): string;

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>>;
}

export const LLM_PROVIDER = Symbol('LLM_PROVIDER');
