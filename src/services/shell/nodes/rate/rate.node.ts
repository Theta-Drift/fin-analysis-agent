import { Inject, Injectable, Logger } from '@nestjs/common';
import { Observable, firstValueFrom, map } from 'rxjs';
import {
  LLM_PROVIDER,
  type LlmProvider,
} from '../../../adapters/llm/llm.provider';
import type { Instrument, Ratio } from '@/interfaces';
import { type RatingState } from '../../state';
import type { SentimentResult } from '../finbert/finbert.node';
import { INSTRUCTIONS, assetRatingSchema } from './template';

export const PROMPT_VERSION = 'graph-v3';

@Injectable()
export class RateNode {
  private readonly log = new Logger(RateNode.name);

  constructor(
    @Inject(LLM_PROVIDER) private readonly llmProvider: LlmProvider,
  ) {}

  rate(
    articleId: string,
    title: string,
    body: string,
    universe: Instrument[],
    ratios: Map<string, Ratio>,
    sentiment?: SentimentResult,
  ): Observable<Partial<RatingState>> {
    const ratedAt = new Date();
    return this.llmProvider
      .getVerdict(
        assetRatingSchema,
        this.systemInstruction(universe, ratios),
        this.articlePrompt(title, body, sentiment),
      )
      .pipe(
        map((verdict) => {
          const known = new Set(
            universe.map((instrument) => this.symbolFor(instrument)),
          );
          const kept = [];
          const dropped = [];
          for (const rating of verdict) {
            if (known.has(rating.symbol)) {
              kept.push(rating);
            } else {
              dropped.push(rating);
            }
          }

          return {
            isRelevant: kept.length > 0,
            ratings: kept,
            ratedAt,
          };
        }),
      );
  }

  async run(state: RatingState): Promise<Partial<RatingState>> {
    return firstValueFrom(
      this.rate(
        state.articleId,
        state.title,
        state.body ?? '',
        state.universe ?? [],
        state.ratios ?? new Map(),
        state.sentiment,
      ),
    );
  }

  private articlePrompt(
    title: string,
    body: string,
    sentiment?: SentimentResult,
  ): string {
    const sentimentLine = sentiment
      ? `\n\nFINBERT SENTIMENT: ${sentiment.label} (${(sentiment.score * 100).toFixed(1)}%) — ${sentiment.scores
          .map((s) => `${s.label}: ${(s.score * 100).toFixed(1)}%`)
          .join(', ')}`
      : '';
    return `HEADLINE: ${title}\n\nBODY: ${body.trim() || '(none provided)'}${sentimentLine}`;
  }

  private systemInstruction(
    universe: Instrument[],
    ratios: Map<string, Ratio>,
  ): string {
    const lines = universe.map((instrument) => {
      const symbol = this.symbolFor(instrument);
      return instrument.name ? `- ${symbol}: ${instrument.name}` : `- ${symbol}`;
    });
    const tapes: string[] = [];
    for (const [symbol, ratio] of ratios) {
      tapes.push(this.tapeBlock(symbol, ratio));
    }
    const tape =
      tapes.length > 0 ? `\n\nTAPE:\n${tapes.join('\n\n')}` : '';
    return `UNIVERSE:\n${lines.join('\n')}\n\n${INSTRUCTIONS}${tape}`;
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

  private symbolFor(instrument: Instrument): string {
    return instrument.ticker ?? instrument.identifier;
  }
}
