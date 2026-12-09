import type { Ohlcv } from './ohlcv';
import type { Quote } from './quote';
import type { Ratio } from './ratio';

export interface InstrumentReport {
  ratio?: Ratio;
  quote?: Quote;
  ohlcv?: Ohlcv[];
}
