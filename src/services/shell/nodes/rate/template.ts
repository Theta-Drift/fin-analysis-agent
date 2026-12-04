import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { FINBERT_INSTRUCTIONS } from '../../shared/instructions';

const log = new Logger('RatingSchema');

export const SCORE_MIN = -100;
export const SCORE_MAX = 100;
export const CONFIDENCE_MIN = 0;
export const CONFIDENCE_MAX = 100;
export const GRADING_WINDOW_MIN = 15;
export const GRADING_WINDOW_MAX = 10_080;

export const INSTRUCTIONS = `
You rate financial news for how it pressures a fixed universe of assets.

Rules:
- Only ever use symbols from the universe above. Never invent one.
- Most general financial news moves none of these assets. Say so by returning
  an empty list. That is the common answer.
- Rate knock-on effects when the causal chain is real (an OPEC supply cut
  lifts crude, and lifts fuel costs for airlines), but never stretch. An oil
  story does not move Apple.
- Do not tag a broad index for a single company's news unless the news is
  big enough to move the index itself.
- The explanation is the product. Name the mechanism; do not restate the
  headline.
- gradingWindowMinutes is when the tape should be checked. Match it to how
  fast this mechanism should show up, not a habit number.
- When a TAPE block is present: last price, day and 52-week range, 50- and
  200-day averages. Use it to judge whether the name is stretched or washed
  out. If the news and the tape agree, the move may already be priced in;
  if they disagree, the news is fighting the tape. Do not copy the tape's
  direction as the rating. Do not ignore the news and rate the chart alone.
  Names without a tape block are still rateable.
${FINBERT_INSTRUCTIONS}
- score MUST be a whole integer from -100 to +100 (e.g. -35, 0, 42). Never
  use a -1.0 to +1.0 decimal scale (do not output values like -0.3 or 0.75).
- confidence MUST be a whole integer from 0 to 100 (e.g. 75, not 0.75).
- gradingWindowMinutes MUST be a whole integer from 15 to 10080.
`.trim();

function clamp(value: number, low: number, high: number, field: string): number {
  const clamped = Math.max(low, Math.min(high, value));
  if (clamped !== value) {
    log.warn(
      `Clamped ${field} ${value} -> ${clamped}: model returned a value outside ${low}..${high}`,
    );
  }
  return clamped;
}

export const assetRatingSchema = z
  .array(
    z.object({
      symbol: z.string().describe('Must be exactly one of the universe symbols.'),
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
      gradingWindowMinutes: z
        .number()
        .int('gradingWindowMinutes must be a whole integer')
        .transform((value) =>
          clamp(value, GRADING_WINDOW_MIN, GRADING_WINDOW_MAX, 'gradingWindowMinutes'),
        )
        .describe(
          'Minutes from now until this rating should be graded against the tape. ' +
            '15–60 for breaking news already moving, 120–480 for the same session, ' +
            '1440–10080 when the mechanism needs a day or more. Pick a horizon; ' +
            'do not default every name to the same number.',
        ),
    }),
  )
  .describe(
    'One entry per affected asset. Empty when no asset is affected. Never ' +
      'rate an asset the news does not actually touch.',
  );

export type AssetRating = z.infer<typeof assetRatingSchema>[number];
