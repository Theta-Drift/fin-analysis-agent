export interface Ratio {
  ticker: string;
  currentPrice?: number | null;
  marketCap?: number | null;
  enterpriseValue?: number | null;
  averageVolume?: number | null;
  currentRatio?: number | null;
  quickRatio?: number | null;
  debtToEquity?: number | null;
  dividendYield?: number | null;
  trailingEps?: number | null;
  enterpriseToEbitda?: number | null;
  enterpriseToRevenue?: number | null;
  freeCashflow?: number | null;
  priceToBook?: number | null;
  trailingPE?: number | null;
  priceToSalesTrailing12Months?: number | null;
  returnOnAssets?: number | null;
  returnOnEquity?: number | null;
  fetchedAt?: string;
}
