import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { DataSourceClient } from './clients/data/data-source.client';
import { GoogleClient } from './clients/llm/google.client';
import { GoogleProviderAdapter } from './llm/google.adapter';
import { LLM_PROVIDER } from './llm/llm.provider';
import { OpenAICompatibleProviderAdapter } from './llm/openai-compatible.adapter';

@Module({
  imports: [HttpModule],
  providers: [
    GoogleClient,
    DataSourceClient,
    GoogleProviderAdapter,
    OpenAICompatibleProviderAdapter,
    { provide: LLM_PROVIDER, useExisting: OpenAICompatibleProviderAdapter },
  ],
  exports: [LLM_PROVIDER, DataSourceClient],
})
export class AdaptersModule {}
