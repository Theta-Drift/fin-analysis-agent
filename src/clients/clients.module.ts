import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DataSourceClient } from './data/data-source.client';
import { LlmProviderAdapter } from './llm/adapter/llm-provider.adapter';
import { LLM_PROVIDER } from './llm/adapter/llm.provider';
import { GoogleClient } from './llm/google.client';
import { OpenRouterClient } from './llm/open-router.client';
import { OpenAICompatibleClient } from './llm/openai-compatible.client';

@Module({
  imports: [HttpModule],
  providers: [
    DataSourceClient,
    GoogleClient,
    OpenRouterClient,
    OpenAICompatibleClient,
    { provide: LLM_PROVIDER, useExisting: OpenAICompatibleClient },
    LlmProviderAdapter,
  ],
  exports: [LlmProviderAdapter, DataSourceClient],
})
export class ClientsModule {}
