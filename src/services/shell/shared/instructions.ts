export const FINBERT_INSTRUCTIONS = `
- When a FINBERT SENTIMENT line is present, treat it as a weak article-level
  tone prior, not a substitute for asset-specific causal reasoning (positive
  news for one company or commodity can still be negative for another). Never
  mention FinBERT or its scores in the explanation.
`.trim();

