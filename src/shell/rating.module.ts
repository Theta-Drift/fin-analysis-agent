import { Module } from '@nestjs/common';
import { AdaptersModule } from '../services/adapters/adapters.module';
import { ToolsModule } from '../tools/tools.module';
import { FinbertNode } from './nodes/finbert/finbert.node';
import { ForecastNode } from './nodes/forecast/forecast.node';
import { RatingGraph } from './graph';
import { RatingOrchestrator } from './orchestrator';
import { RateNode } from './nodes/rate/rate.node';

@Module({
  imports: [AdaptersModule, ToolsModule],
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
