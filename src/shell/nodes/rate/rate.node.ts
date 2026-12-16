import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import type { InstrumentReport } from '@/interfaces';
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
      .map((i) => {
        const aliases = i.aliases?.length ? ` (also: ${i.aliases.join(', ')})` : '';
        return `- ${i.ticker}: ${i.name ?? i.ticker}${aliases}`;
      })
      .join('\n');

    const tapes = Object.entries(state.report ?? {})
      .map(([ticker, entry]) => this.tapeBlock(ticker, entry))
      .filter((block): block is string => Boolean(block));

    const tape = tapes.length > 0 ? `\n\nTAPE:\n${tapes.join('\n\n')}` : '';

    return `INSTRUMENTS:\n${instruments}\n\n${INSTRUCTIONS}${tape}`;
  }

  private tapeBlock(ticker: string, report: InstrumentReport): string | null {
    const lines = Object.entries({ ...report.ratio, ...report.quote })
      .filter(([key, value]) => value != null && key !== 'ticker' && key !== 'fetchedAt')
      .map(([key, value]) => `${key}: ${value}`);

    if (lines.length === 0) return null;
    return [ticker, ...lines].join('\n');
  }
}
