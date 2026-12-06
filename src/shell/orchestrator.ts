import { Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { type GraphInput, RatingGraph } from './graph';
import { type RatingState } from './state';

@Injectable()
export class RatingOrchestrator {
  constructor(private readonly ratingGraph: RatingGraph) {}

  rate(input: GraphInput): Observable<RatingState> {
    return this.ratingGraph.invoke(input);
  }
}
