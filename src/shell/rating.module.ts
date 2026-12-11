import { Module } from '@nestjs/common';
import { ClientsModule } from '../clients/clients.module';
import { FinbertNode } from './nodes/finbert/finbert.node';
import { RatingGraph } from './graph';
import { RatingOrchestrator } from './orchestrator';
import { RateNode } from './nodes/rate/rate.node';

@Module({
  imports: [ClientsModule],
  providers: [
    FinbertNode,
    RateNode,
    RatingGraph,
    RatingOrchestrator,
  ],
  exports: [RatingGraph, RatingOrchestrator],
})
export class RatingModule {}
