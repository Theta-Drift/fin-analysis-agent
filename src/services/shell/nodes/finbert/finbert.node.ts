import { Injectable, Logger } from '@nestjs/common';
import {
  pipeline,
  type TextClassificationPipeline,
} from '@huggingface/transformers';
import { type RatingState } from '../../state';

export const FINBERT_MODEL = 'Xenova/finbert';

export interface SentimentScore {
  label: string;
  score: number;
}

export interface SentimentResult {
  label: string;
  score: number;
  scores: SentimentScore[];
}

@Injectable()
export class FinbertNode {
  private readonly log = new Logger(FinbertNode.name);
  private classifierPromise: Promise<TextClassificationPipeline> | null = null;

  private getClassifier(): Promise<TextClassificationPipeline> {
    if (!this.classifierPromise) {
      this.log.log(`Loading local FinBERT model (${FINBERT_MODEL})...`);
      this.classifierPromise = pipeline(
        'text-classification',
        FINBERT_MODEL,
        { dtype: 'fp16' },
      ).catch((err) => {
        this.classifierPromise = null;
        throw err;
      });
    }
    return this.classifierPromise;
  }

  async analyze(title: string, body: string): Promise<SentimentResult | undefined> {
    const text = [title, body]
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
      .join('\n\n');

    if (!text) {
      return undefined;
    }

    const classifier = await this.getClassifier();
    const raw = await classifier(text, { top_k: null });
    const scores: SentimentScore[] = raw.map((item) => ({
      label: item.label,
      score: item.score,
    }));

    const top = scores[0];
    if (!top) {
      return undefined;
    }

    return {
      label: top.label,
      score: top.score,
      scores,
    };
  }

  async run(state: RatingState): Promise<Partial<RatingState>> {
    const sentiment = await this.analyze(state.title ?? '', state.body ?? '');
    return { sentiment };
  }
}
