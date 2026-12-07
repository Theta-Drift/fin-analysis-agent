import { Module } from '@nestjs/common';
import { ClientsModule } from '../clients/clients.module';
import { ToolsModule } from '../tools/tools.module';
import { FinbertNode } from './nodes/finbert/finbert.node';
import { ForecastNode } from './nodes/forecast/forecast.node';
import { RatingGraph } from './graph';
import { RatingOrchestrator } from './orchestrator';
import { RateNode } from './nodes/rate/rate.node';

@Module({
  imports: [ClientsModule, ToolsModule],
  providers: [
    FinbertNode,
    ForecastNode,
    RateNode,
    RatingGraph,
    RatingOrchestrator,
  ],
  exports: [RatingGraph, RatingOrchestrator],
})
export class RatingModule {}
