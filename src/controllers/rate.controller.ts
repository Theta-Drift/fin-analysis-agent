import { Body, Controller, Post } from '@nestjs/common';
import type { Article, Instrument } from '@/interfaces';
import { RatingOrchestrator } from '../services/shell/orchestrator';

export interface RateRequest {
  article: Pick<Article, 'id' | 'title' | 'body'>;
  instruments: Instrument[];
}

@Controller('api/v1/rate')
export class RateController {
  constructor(private readonly ratingOrchestrator: RatingOrchestrator) {}

  @Post()
  rate(@Body() body: RateRequest) {
    return this.ratingOrchestrator.rate({
      articleId: body.article.id,
      title: body.article.title,
      body: body.article.body ?? '',
      universe: body.instruments,
    });
  }
}
