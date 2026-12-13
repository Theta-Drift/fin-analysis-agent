import { Injectable, Logger } from '@nestjs/common';
import { EMPTY, catchError, switchMap } from 'rxjs';
import { ApplicationBaseClient } from '../clients/application/application-base.client';
import { type GraphInput, RatingGraph } from './graph';

@Injectable()
export class RatingOrchestrator {
  private readonly logger = new Logger(RatingOrchestrator.name);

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
        catchError((_: unknown) => {
          this.logger.log(
            `End graph, failed for article ${input.articleId}`
          );
          return EMPTY;
        }),
      )
      .subscribe();
  }
}
