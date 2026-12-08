import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { Inject, Injectable } from '@nestjs/common';
import { Observable, from, map } from 'rxjs';
import type { z } from 'zod';
import { ENV, type Env } from '../../config/configuration';
import type { LlmProvider } from './adapter/llm.provider';

@Injectable()
export class GoogleClient implements LlmProvider {
  private readonly model: ChatGoogleGenerativeAI;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.model = new ChatGoogleGenerativeAI({
      model: this.env.LLM_PROVIDER_MODEL,
      apiKey: this.env.LLM_PROVIDER_API_KEY,
    });
  }

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>> {
    return from(
      this.model.withStructuredOutput(schema, { name: 'verdict' }).invoke([
        { role: 'system', content: systemInstruction },
        { role: 'user', content: input },
      ]),
    ).pipe(map((parsed) => parsed as z.infer<S>));
  }
}
