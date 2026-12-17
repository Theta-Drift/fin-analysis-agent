import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  type MiddlewareConsumer,
  Module,
  type NestModule,
} from '@nestjs/common';
import { Histogram } from '@prometheus-io/client';
import {
  InjectMetric,
  PrometheusModule,
  makeHistogramProvider,
} from '@willsoto/nestjs-prometheus';

const HTTP_REQUESTS_METRIC = 'http_server_requests_seconds';


@Module({
  imports: [PrometheusModule.register()],
  providers: [
    makeHistogramProvider({
      name: HTTP_REQUESTS_METRIC,
      help: 'HTTP server request duration in seconds',
      labelNames: ['method', 'route', 'status'],
    }),
  ],
})

export class MetricsModule implements NestModule {
  constructor(
    @InjectMetric(HTTP_REQUESTS_METRIC)
    private readonly requests: Histogram<string>,
  ) {}

  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply((req: IncomingMessage & { route?: { path: string } }, res: ServerResponse, next: () => void) => {
        const stop = this.requests.startTimer();
        
        res.on('finish', () =>
          stop({
            method: req.method,
            route: req.route?.path ?? 'unmatched',
            status: res.statusCode,
          }),
        );
        next();
      })
      .exclude('/metrics')
      .forRoutes('{*path}');
  }
}
