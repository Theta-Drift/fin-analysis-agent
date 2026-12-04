import { END, START, StateGraph } from '@langchain/langgraph';
import { Injectable } from '@nestjs/common';
import { Observable, defer } from 'rxjs';
import type { Instrument } from '@/interfaces';
import { CurateNode } from './nodes/curate/curate.node';
import { FinbertNode } from './nodes/finbert/finbert.node';
import { RateNode } from './nodes/rate/rate.node';
import { RatingStateAnnotation, type RatingState } from './state';

export interface GraphInput {
  articleId: string;
  title: string;
  body: string;
  universe: Instrument[];
}

@Injectable()
export class RatingGraph {
  private readonly compiled: ReturnType<typeof this.buildGraph>;

  constructor(
    curateNode: CurateNode,
    finbertNode: FinbertNode,
    rateNode: RateNode,
  ) {
    this.compiled = this.buildGraph(curateNode, finbertNode, rateNode);
  }

  invoke(input: GraphInput): Observable<RatingState> {
    return defer(() => this.compiled.invoke(input));
  }

  private buildGraph(
    _curateNode: CurateNode,
    finbertNode: FinbertNode,
    rateNode: RateNode,
  ) {
    return new StateGraph(RatingStateAnnotation)
      // .addNode('curate', (state) => _curateNode.run(state))
      .addNode('finbert', (state) => finbertNode.run(state))
      .addNode('rate', (state) => rateNode.run(state))

      .addEdge(START, 'finbert')
      .addEdge('finbert', 'rate')
      // .addConditionalEdges(
      //   'curate',
      //   (state: RatingState) =>
      //     (state.universe ?? []).length > 0 ? 'rate' : END,
      //   { rate: 'rate', [END]: END },
      // )
      .addEdge('rate', END)
      .compile();
  }
}
