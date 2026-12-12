import { Injectable } from '@nestjs/common';
import { EMPTY, switchMap } from 'rxjs';
import { ApplicationBaseClient } from '../clients/application/application-base.client';
import { type GraphInput, RatingGraph } from './graph';

@Injectable()
export class RatingOrchestrator {
  constructor(
    private readonly ratingGraph: RatingGraph,
    private readonly application: ApplicationBaseClient,
  ) {}

  rate(input: GraphInput): void {
    this.ratingGraph
      .invoke(input)
      .pipe(
        switchMap((state) =>
          state.ratings?.length
            ? this.application.saveRatings(state.articleId, state.ratings)
            : EMPTY,
        ),
      )
      .subscribe();
  }
}
