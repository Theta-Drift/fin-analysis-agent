import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { QuantProxy } from '../../../tools/quant.proxy';
import { type RatingState } from '../../state';

@Injectable()
export class FinbertNode {
  constructor(private readonly quant: QuantProxy) {}

  async run(state: RatingState): Promise<Partial<RatingState>> {
    const text = `${state.title ?? ''}\n\n${state.body ?? ''}`;

    if (!text) return { sentiment: undefined };

    const sentiment = await firstValueFrom(
      this.quant.call<Record<string, number>>('finbert', { text }),
    );

    return { sentiment };
  }
}
