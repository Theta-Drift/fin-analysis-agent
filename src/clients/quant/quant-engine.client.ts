import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { Observable, map } from 'rxjs';

export const QUANT_GRPC = Symbol('QUANT_GRPC');

interface QuantEngineService {
  finbert(request: { text: string }): Observable<{
    scores: Record<string, number>;
  }>;
}

@Injectable()
export class QuantEngineClient implements OnModuleInit {
  private service!: QuantEngineService;

  constructor(@Inject(QUANT_GRPC) private readonly grpc: ClientGrpc) {}

  onModuleInit() {
    this.service = this.grpc.getService<QuantEngineService>('QuantEngine');
  }

  finbert(text: string): Observable<Record<string, number>> {
    return this.service.finbert({ text }).pipe(map((res) => res.scores));
  }
}
