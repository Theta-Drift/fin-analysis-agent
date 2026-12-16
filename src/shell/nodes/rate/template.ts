import { z } from 'zod';
import { clamp } from '../../shared/helpers';

export const SCORE_MIN = -100;
export const SCORE_MAX = 100;
export const CONFIDENCE_MIN = 0;
export const CONFIDENCE_MAX = 100;

export const FINBERT_INSTRUCTIONS = `
- When a FINBERT SENTIMENT line is present, treat it as a weak article-level
  tone prior, not a substitute for asset-specific causal reasoning (positive
  news for one company or commodity can still be negative for another). Never
  mention FinBERT or its scores in the explanation.`.trim();

export const INSTRUCTIONS = `
You rate financial news for how it pressures a fixed list of instruments.

Rules:
- Only ever use tickers from the instruments above. Never invent one.
- Most general financial news moves none of these assets. Say so by returning
  an empty list. That is the common answer.
- Rate knock-on effects when the causal chain is real (an OPEC supply cut
  lifts crude, and lifts fuel costs for airlines), but never stretch. An oil
  story does not move Apple.
- Do not tag a broad index for a single company's news unless the news is
  big enough to move the index itself.
- The explanation is the product. Name the mechanism; do not restate the
  headline.
- Grade for 24-hour impact: rate how this pressures the asset over the next day.
- When a TAPE block is present it lists quote and ratio fields by their
  field names. Use price, day and 52-week ranges and the 50- and
  200-day averages to judge whether the name is stretched or washed out. If
  the news and the tape agree, the move may already be priced in; if they
  disagree, the news is fighting the tape. Do not copy the tape's direction
  as the rating. Do not ignore the news and rate the chart alone. Names
  without a tape block are still rateable.
- Use the ratio fields to size sensitivity, not direction: high
  debtToEquity or weak currentRatio/quickRatio amplify rate, credit and
  funding news; rich trailingPE, priceToSalesTrailing12Months or
  enterpriseToEbitda amplify disappointments; marketCap tells you how much a
  given dollar impact matters. debtToEquity, dividendYield and
  regularMarketChangePercent are already percentages.
${FINBERT_INSTRUCTIONS}
- score MUST be a whole integer from -100 to +100 (e.g. -35, 0, 42). Never
  use a -1.0 to +1.0 decimal scale (do not output values like -0.3 or 0.75).
- confidence MUST be a whole integer from 0 to 100 (e.g. 75, not 0.75).
`.trim();

export const assetRatingSchema = z
  .array(
    z.object({
      ticker: z.string().describe('Must be exactly one of the instrument tickers.'),
      score: z
        .number()
        .int('score must be a whole integer on the -100 to +100 scale, not a decimal')
        .transform((value) => clamp(value, SCORE_MIN, SCORE_MAX, 'score'))
        .describe(
          'Whole integer directional pressure on a -100 to +100 scale (not ' +
            '-1 to +1). 0 is genuinely neutral. ±1–20 barely detectable, ±21–40 ' +
            'modest, ±41–70 material, ±71–90 large, ±91–100 extreme / ' +
            'thesis-changing. Use the full range; do not cluster on round tens.',
        ),
      confidence: z
        .number()
        .int('confidence must be a whole integer on the 0 to 100 scale, not a decimal')
        .transform((value) =>
          clamp(value, CONFIDENCE_MIN, CONFIDENCE_MAX, 'confidence'),
        )
        .describe('Whole integer 0–100 (not 0–1). How sure you are of the direction.'),
      explanation: z
        .string()
        .describe(
          'One or two sentences naming the mechanism. Must say something the ' +
            'headline does not already say.',
        ),
    }),
  )
  .describe(
    'One entry per affected asset. Empty when no asset is affected. Never ' +
      'rate an asset the news does not actually touch.',
  );

export type AssetRating = z.infer<typeof assetRatingSchema>[number];
