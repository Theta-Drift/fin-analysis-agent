import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ENV, type Env } from '../../../../config/configuration';

@Injectable()
export class DataSourceClient {
  constructor(
    private readonly http: HttpService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  get<T>(path: string, params?: Record<string, unknown>): Observable<T> {
    return this.http
      .get<T>(`${this.env.DATA_SOURCE_BASE_URL}${path}`, { params })
      .pipe(map((res) => res.data));
  }
}
