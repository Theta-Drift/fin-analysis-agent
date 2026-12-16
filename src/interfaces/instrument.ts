export type AssetClass = 'EQUITY' | 'ETF' | 'MUTUALFUND';

export interface Instrument {
  ticker: string;
  assetClass: AssetClass;
  name?: string | null;
  aliases?: string[];
  exchange?: string | null;
  currency?: string | null;
}
