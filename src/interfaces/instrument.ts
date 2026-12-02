export type AssetClass = 'EQUITY' | 'ETF';

export interface Instrument {
  assetClass: AssetClass;
  identifier: string;
  isin: string | null;
  ticker: string | null;
  name: string | null;
  sector: string | null;
  wkn: string | null;
}
