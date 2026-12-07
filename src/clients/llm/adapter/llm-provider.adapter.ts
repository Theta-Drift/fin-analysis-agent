import { Inject, Injectable } from '@nestjs/common';
import type { Observable } from 'rxjs';
import type { z } from 'zod';
import { LLM_PROVIDER, type LlmProvider } from './llm.provider';

@Injectable()
export class LlmProviderAdapter {
  constructor(@Inject(LLM_PROVIDER) private readonly provider: LlmProvider) {}

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>> {
    return this.provider.getVerdict(schema, systemInstruction, input);
  }
}
