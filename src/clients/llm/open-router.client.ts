import { OpenRouter } from '@openrouter/sdk';
import type { ChatResult } from '@openrouter/sdk/models';
import { Inject, Injectable } from '@nestjs/common';
import { Observable, from, map } from 'rxjs';
import { z } from 'zod';
import { ENV, type Env } from '../../config/configuration';
import type { LlmProvider } from './adapter/llm.provider';

@Injectable()
export class OpenRouterClient implements LlmProvider {
  private readonly client: OpenRouter;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.client = new OpenRouter({ apiKey: this.env.OPEN_ROUTER_API_KEY });
  }

  getVerdict<S extends z.ZodType>(
    schema: S,
    systemInstruction: string,
    input: string,
  ): Observable<z.infer<S>> {
    return from(
      this.client.chat.send({
        chatRequest: {
          model: this.env.OPEN_ROUTER_LLM_TEXT,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: input },
          ],
          provider: {
            only: ['deepinfra/fp8'],
            allowFallbacks: false,
            requireParameters: true,
          },
          responseFormat: {
            type: 'json_schema',
            jsonSchema: {
              name: 'verdict',
              strict: true,
              schema: z.toJSONSchema(schema, { io: 'input' }),
            },
          },
          stream: false,
        },
      }),
    ).pipe(
      map((response) => {
        const content = (response as ChatResult).choices[0].message.content;
        return schema.parse(JSON.parse(content as string));
      }),
    );
  }
}
