import { Inject, Injectable, Logger } from '@nestjs/common';
import { Observable, firstValueFrom, map, of, switchMap } from 'rxjs';
import {
  LLM_PROVIDER,
  type LlmProvider,
} from '../../../adapters/llm/llm.provider';
import { EulerpoolMcpClient } from '../../../tools/eulerpool-mcp.client';
import type { Instrument, Ratio } from '@/interfaces';
import { z } from 'zod';
import { type RatingState } from '../../state';

const filterAssetsSchema = z.object({
  symbols: z.array(z.string()),
});

const CANDIDATE_LIMIT = 16;

const INSTRUCTIONS = `
You pick which assets a news article might move. You do not score them.

Rules:
- Only emit symbols from the candidate list. Never invent one.
- At most 16. Prefer names the story actually mentions.
- Knock-ons only when the chain is real (OPEC cut -> crude; crude -> airlines).
  Do not stretch. An oil story does not move Apple.
- Broad indices only if the news is big enough to move the index itself.
- Empty list is the common answer for general chatter.
`.trim();

export interface Curated {
  universe: Instrument[];
  ratios: Map<string, Ratio>;
}

@Injectable()
export class CurateNode {
  private readonly log = new Logger(CurateNode.name);

  constructor(
    @Inject(LLM_PROVIDER) private readonly llmProvider: LlmProvider,
    private readonly mcpClient: EulerpoolMcpClient,
  ) {}

  curate(
    title: string,
    body: string,
    candidates: Instrument[],
  ): Observable<Curated> {
    const known = new Map(
      candidates.map((instrument) => [
        this.symbolFor(instrument).toUpperCase(),
        instrument,
      ]),
    );
    const lines = candidates
      .map((instrument) =>
        `${this.symbolFor(instrument)} ${instrument.name ?? ''}`.trim(),
      )
      .join('\n');

    return this.llmProvider
      .getVerdict(
        filterAssetsSchema,
        `CANDIDATES:\n${lines}\n\n${INSTRUCTIONS}`,
        this.articlePrompt(title, body),
      )
      .pipe(
        map((verdict) => {
          const picked: Instrument[] = [];
          const seen = new Set<string>();
          const dropped: string[] = [];
          for (const symbol of verdict.symbols) {
            const instrument = known.get(symbol.trim().toUpperCase());
            if (instrument === undefined) {
              dropped.push(symbol);
              continue;
            }
            const key = this.symbolFor(instrument);
            if (seen.has(key)) {
              continue;
            }
            seen.add(key);
            picked.push(instrument);
            if (picked.length >= CANDIDATE_LIMIT) {
              break;
            }
          }
          if (dropped.length > 0) {
            this.log.warn(`Curate dropped unknown symbols ${dropped.join(', ')}`);
          }

          return picked;
        }),
        switchMap((picked) =>
          picked.length === 0
            ? of({ universe: picked, ratios: new Map<string, Ratio>() })
            : this.mcpClient
                .getRatiosBySymbol(
                  picked.map((instrument) => this.symbolFor(instrument)),
                )
                .pipe(map((ratios) => ({ universe: picked, ratios }))),
        ),
      );
  }

  private articlePrompt(title: string, body: string): string {
    return `HEADLINE: ${title}\n\nBODY: ${body.trim() || '(none provided)'}`;
  }

  private symbolFor(instrument: Instrument): string {
    return instrument.ticker ?? instrument.identifier;
  }

  async run(state: RatingState): Promise<Partial<RatingState>> {
    const { universe, ratios } = await firstValueFrom(
      this.curate(state.title, state.body ?? '', state.candidates ?? []),
    );

    if (universe.length === 0) {
      this.log.log(
        `No candidates for ${state.articleId} — skipping rating model`,
      );
      return { universe: [], ratios, isRelevant: false, ratings: [] };
    }

    this.log.log(
      `Rating universe for ${state.articleId} (${universe.length}): ` +
        universe.map((instrument) => this.symbolFor(instrument)).join(', '),
    );
    return { universe, ratios };
  }
}
