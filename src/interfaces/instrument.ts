export type AssetClass = 'EQUITY' | 'ETF';

export interface Instrument {
  assetClass: AssetClass;
  identifier: string;
  isin?: string;
  ticker?: string;
  name?: string;
  sector?: string;
  wkn?: string;
}
