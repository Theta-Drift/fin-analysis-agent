import { Inject, Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { Observable, from, map, tap } from 'rxjs';
import { z } from 'zod';
import { ENV, type Env } from '../../../config/configuration';
import type { LlmProvider } from './llm.provider';

@Injectable()
export class OpenAICompatibleProviderAdapter implements LlmProvider {
  private readonly log = new Logger(OpenAICompatibleProviderAdapter.name);
  private readonly client: OpenAI;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.client = new OpenAI({
      apiKey: this.env.LLM_API_KEY || 'local',
      baseURL: this.env.OPENAI_COMPATIBLE_BASE_URL,
    });
  }

  modelFor(): string {
    return this.env.LLM_MODEL;
  }

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>> {
    const started = Date.now();
    return from(
      this.client.chat.completions.create({
        model: this.modelFor(),
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: input },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'verdict',
            strict: true,
            schema: z.toJSONSchema(schema, { io: 'input' }) as Record<
              string,
              unknown
            >,
          },
        },
      }),
    ).pipe(
      map((response) => {
        const content = response.choices[0]?.message.content;
        if (!content) {
          throw new Error('OpenAI-compatible provider returned empty content');
        }
        return schema.parse(JSON.parse(content));
      }),
      tap(() =>
        this.log.debug(`${this.modelFor()} in ${Date.now() - started}ms`),
      ),
    );
  }
}
