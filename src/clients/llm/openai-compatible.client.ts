import { Inject, Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { Observable, from, map } from 'rxjs';
import { z } from 'zod';
import { ENV, type Env } from '../../config/configuration';
import type { LlmProvider } from './adapter/llm.provider';

@Injectable()
export class OpenAICompatibleClient implements LlmProvider {
  private readonly client: OpenAI;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.client = new OpenAI({
      apiKey: this.env.LLM_PROVIDER_API_KEY || 'local',
      baseURL: this.env.LLM_PROVIDER_BASE_URL,
    });
  }

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>> {
    return from(
      this.client.chat.completions.create({
        model: this.env.LLM_PROVIDER_MODEL,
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
      map((response) =>
        schema.parse(JSON.parse(response.choices[0].message.content!)),
      ),
    );
  }
}
