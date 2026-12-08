import { END, START, StateGraph } from '@langchain/langgraph';
import { Injectable } from '@nestjs/common';
import { Observable, defer } from 'rxjs';
import type { Instrument, InstrumentReport } from '@/interfaces';
import { FinbertNode } from './nodes/finbert/finbert.node';
import { RateNode } from './nodes/rate/rate.node';
import { RatingStateAnnotation, type RatingState } from './state';

export interface GraphInput {
  articleId: string;
  title: string;
  body: string;
  instruments: Instrument[];
  report: Record<string, InstrumentReport>;
}

@Injectable()
export class RatingGraph {
  private readonly compiled: ReturnType<typeof this.buildGraph>;

  constructor(finbertNode: FinbertNode, rateNode: RateNode) {
    this.compiled = this.buildGraph(finbertNode, rateNode);
  }

  invoke(input: GraphInput): Observable<RatingState> {
    return defer(() => this.compiled.invoke(input));
  }

  private buildGraph(finbertNode: FinbertNode, rateNode: RateNode) {
    return new StateGraph(RatingStateAnnotation)
      .addNode('finbert', (state) => finbertNode.run(state))
      .addNode('rate', (state) => rateNode.run(state))
      .addEdge(START, 'finbert')
      .addEdge('finbert', 'rate')
      .addEdge('rate', END)
      .compile();
  }
}
