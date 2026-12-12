import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import type { Article, Instrument, InstrumentReport } from '@/interfaces';
import { RatingOrchestrator } from '../shell/orchestrator';

export interface RateRequest {
  article: Article;
  instruments: Instrument[];
  report?: Record<string, InstrumentReport>;
}

@Controller()
export class AgentController {
  constructor(private readonly ratingOrchestrator: RatingOrchestrator) {}

  @Get('health')
  health() {
    return { message: 'available' };
  }

  @Post('api/v1/rate')
  @HttpCode(HttpStatus.ACCEPTED)
  rate(@Body() body: RateRequest) {
    this.ratingOrchestrator
      .rate({
        articleId: body.article.id,
        title: body.article.title,
        body: body.article.body ?? '',
        instruments: body.instruments,
        report: body.report ?? {},
      })
      .subscribe();

    return { status: 'received' };
  }
}
