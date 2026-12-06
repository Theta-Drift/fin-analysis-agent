import { Annotation } from '@langchain/langgraph';
import type { Instrument, Ratio } from '@/interfaces';
import type { AssetRating } from './nodes/rate/template';

export const RatingStateAnnotation = Annotation.Root({
  articleId: Annotation<string>,
  title: Annotation<string>,
  body: Annotation<string>,
  universe: Annotation<Instrument[]>,
  sentiment: Annotation<Record<string, number> | undefined>,
  isRelevant: Annotation<boolean>,
  ratings: Annotation<AssetRating[]>,
  ratios: Annotation<Map<string, Ratio>>,
  ratedAt: Annotation<Date>,
});

export type RatingState = typeof RatingStateAnnotation.State;
