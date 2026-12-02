import { Module } from '@nestjs/common';
import { GoogleClient } from './clients/google.client';
import { GoogleProviderAdapter } from './llm/google.adapter';
import { LLM_PROVIDER } from './llm/llm.provider';
import { OpenAICompatibleProviderAdapter } from './llm/openai-compatible.adapter';

@Module({
  providers: [
    GoogleClient,
    GoogleProviderAdapter,
    OpenAICompatibleProviderAdapter,
    { provide: LLM_PROVIDER, useExisting: OpenAICompatibleProviderAdapter },
  ],
  exports: [LLM_PROVIDER],
})
export class AdaptersModule {}
