import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { ENV, type Env } from '../../config/configuration';
import type { AssetRating } from '../../shell/nodes/rate/template';

@Injectable()
export class ApplicationBaseClient {
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpService,
    @Inject(ENV) env: Env,
  ) {
    this.baseUrl = env.APPLICATION_BASE_URL;
  }

  saveRatings(articleId: string, ratings: AssetRating[]) {
    return this.http.post(
      `${this.baseUrl}/articles/${articleId}/ratings`,
      ratings,
    );
  }
}
