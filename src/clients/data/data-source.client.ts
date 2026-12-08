import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ENV, type Env } from '../../config/configuration';

@Injectable()
export class DataSourceClient {
  private readonly baseUrl: string;

  constructor(
    private readonly http: HttpService,
    @Inject(ENV) env: Env,
  ) {
    this.baseUrl = env.DATA_SOURCE_BASE_URL;
  }

  get<T>(path: string, params?: Record<string, unknown>): Observable<T> {
    return this.http
      .get<T>(`${this.baseUrl}${path}`, { params })
      .pipe(map((res) => res.data));
  }
}
