import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { QuantEngineClient } from '../../../clients/quant/quant-engine.client';
import { type RatingState } from '../../state';

@Injectable()
export class FinbertNode {
  constructor(private readonly quant: QuantEngineClient) {}

  async run(state: RatingState): Promise<Partial<RatingState>> {
    const text = `${state.title ?? ''}\n\n${state.body ?? ''}`;

    if (!text) return { sentiment: undefined };

    const sentiment = await firstValueFrom(this.quant.finbert(text));

    return { sentiment };
  }
}
