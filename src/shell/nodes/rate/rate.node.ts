import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import type { Ratio } from '@/interfaces';
import { LlmProviderAdapter } from '../../../clients/llm/adapter/llm-provider.adapter';
import { type RatingState } from '../../state';
import { INSTRUCTIONS, assetRatingSchema } from './template';

@Injectable()
export class RateNode {
  constructor(private readonly llmAdapter: LlmProviderAdapter) {}

  async run(state: RatingState): Promise<Partial<RatingState>> {
    const ratings = await firstValueFrom(
      this.llmAdapter.getVerdict(
        assetRatingSchema,
        this.systemInstruction(state),
        this.articlePrompt(state),
      ),
    );

    return {
      ratings,
      ratedAt: new Date(),
    };
  }

  private articlePrompt(state: RatingState): string {
    const sentiment = state.sentiment
      ? `\n\nFINBERT SENTIMENT: ${Object.entries(state.sentiment)
          .map(([label, score]) => `${label}: ${(score * 100).toFixed(1)}%`)
          .join(', ')}`
      : '';

    return `HEADLINE: ${state.title}\n\nBODY: ${state.body ?? ''}${sentiment}`;
  }

  private systemInstruction(state: RatingState): string {
    const instruments = (state.instruments ?? [])
      .map((i) => `- ${i.identifier}: ${i.name}`)
      .join('\n');

    const tapes: string[] = [];
    for (const [symbol, ratio] of state.ratios ?? new Map<string, Ratio>()) {
      tapes.push(this.tapeBlock(symbol, ratio));
    }
    
    const tape = tapes.length > 0 ? `\n\nTAPE:\n${tapes.join('\n\n')}` : '';

    return `INSTRUMENTS:\n${instruments}\n\n${INSTRUCTIONS}${tape}`;
  }

  private tapeBlock(symbol: string, ratio: Ratio): string {
    const lines = Object.entries(ratio.data).map(
      ([key, value]) => `${this.formatRatioKey(key)}: ${value}`,
    );
    return [symbol, ...lines].join('\n');
  }

  private formatRatioKey(key: string): string {
    return key
      .replace(/TTM$/, ' Trailing Twelve Months')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/^./, (char) => char.toUpperCase());
  }
}
