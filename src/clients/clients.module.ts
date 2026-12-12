import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import {
  ClientsModule as NestClientsModule,
  Transport,
} from '@nestjs/microservices';
import { join } from 'node:path';
import { ENV, type Env } from '../config/configuration';
import { ApplicationBaseClient } from './application/application-base.client';
import { LlmProviderAdapter } from './llm/adapter/llm-provider.adapter';
import { LLM_PROVIDER } from './llm/adapter/llm.provider';
import { GoogleClient } from './llm/google.client';
import { OpenRouterClient } from './llm/open-router.client';
import { OpenAICompatibleClient } from './llm/openai-compatible.client';
import { QUANT_GRPC, QuantEngineClient } from './quant/quant-engine.client';

@Module({
  imports: [
    HttpModule,
    NestClientsModule.registerAsync([
      {
        name: QUANT_GRPC,
        inject: [ENV],
        useFactory: (env: Env) => ({
          transport: Transport.GRPC,
          options: {
            package: 'quant',
            protoPath: join(process.cwd(), 'proto/quant.proto'),
            url: env.QUANT_ENGINE_GRPC_URL,
          },
        }),
      },
    ]),
  ],
  providers: [
    ApplicationBaseClient,
    QuantEngineClient,
    GoogleClient,
    OpenRouterClient,
    OpenAICompatibleClient,
    { provide: LLM_PROVIDER, useExisting: OpenAICompatibleClient },
    LlmProviderAdapter,
  ],
  exports: [LlmProviderAdapter, ApplicationBaseClient, QuantEngineClient],
})
export class ClientsModule {}
