import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { Inject, Injectable } from '@nestjs/common';
import { Observable, defer } from 'rxjs';
import type { z } from 'zod';
import { GoogleClient } from '../clients/llm/google.client';
import { ENV, type Env } from '../../../config/configuration';
import type { LlmProvider } from './llm.provider';

@Injectable()
export class GoogleProviderAdapter implements LlmProvider {
  private readonly client: ChatGoogleGenerativeAI;

  constructor(
    private readonly googleClient: GoogleClient,
    @Inject(ENV) private readonly env: Env,
  ) {
    this.client = new ChatGoogleGenerativeAI({
      model: this.env.LLM_MODEL,
      apiKey: this.env.LLM_API_KEY,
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
    return defer(() =>
      this.googleClient.getVerdict(
        this.client,
        schema,
        systemInstruction,
        input,
      ),
    );
  }
}
