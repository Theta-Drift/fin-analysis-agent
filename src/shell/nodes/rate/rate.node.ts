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
      .filter((i) => i.ticker)
      .map((i) => `- ${i.ticker}: ${i.name}`)
      .join('\n');

    const tapes = Object.entries(state.report ?? {})
      .map(([symbol, entry]) => this.tapeBlock(symbol, entry))
      .filter((block): block is string => Boolean(block));

    const tape = tapes.length > 0 ? `\n\nTAPE:\n${tapes.join('\n\n')}` : '';

    return `INSTRUMENTS:\n${instruments}\n\n${INSTRUCTIONS}${tape}`;
  }

  private tapeBlock(symbol: string, report: InstrumentReport): string | null {
    const lines: string[] = [];

    if (report.quote?.price != null) {
      lines.push(`Price: ${report.quote.price}`);
    }

    if (report.ratio?.data) {
      for (const [key, value] of Object.entries(report.ratio.data)) {
        lines.push(`${this.formatRatioKey(key)}: ${value}`);
      }
    }

    if (lines.length === 0) return null;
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
