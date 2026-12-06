import { Injectable, Logger } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { QuantProxy } from '../../../tools/quant.proxy';

@Injectable()
export class ForecastNode {
  private readonly log = new Logger(ForecastNode.name);

  constructor(private readonly quant: QuantProxy) {}

  run(): Observable<{ message: string }> {
    return this.quant
      .call<{ message: string }>('time-series')
      .pipe(tap((data) => this.log.log(data.message)));
  }
}
