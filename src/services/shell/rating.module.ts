import { Module } from '@nestjs/common';
import { AdaptersModule } from '../adapters/adapters.module';
import { ToolsModule } from '../tools/tools.module';
import { CurateNode } from './nodes/curate/curate.node';
import { RatingGraph } from './graph';
import { RatingOrchestrator } from './orchestrator';
import { RateNode } from './nodes/rate/rate.node';

@Module({
  imports: [AdaptersModule, ToolsModule],
  providers: [
    CurateNode,
    RateNode,
    RatingGraph,
    RatingOrchestrator,
  ],
  exports: [RatingGraph, RatingOrchestrator],
})
export class RatingModule {}
