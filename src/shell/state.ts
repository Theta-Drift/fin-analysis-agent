import { Annotation } from '@langchain/langgraph';
import type { Instrument, InstrumentReport } from '@/interfaces';
import type { AssetRating } from './nodes/rate/template';

export const RatingStateAnnotation = Annotation.Root({
  articleId: Annotation<string>,
  title: Annotation<string>,
  body: Annotation<string>,
  instruments: Annotation<Instrument[]>,
  report: Annotation<Record<string, InstrumentReport>>,
  sentiment: Annotation<Record<string, number> | undefined>,
  ratings: Annotation<AssetRating[]>,
  ratedAt: Annotation<Date>,
});

export type RatingState = typeof RatingStateAnnotation.State;
