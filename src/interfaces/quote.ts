export interface Quote {
  ticker: string;
  name?: string | null;
  exchange?: string | null;
  currency?: string | null;
  regularMarketPrice?: number | null;
  regularMarketTime?: string | null;
  regularMarketChange?: number | null;
  regularMarketChangePercent?: number | null;
  regularMarketVolume?: number | null;
  regularMarketDayLow?: number | null;
  regularMarketDayHigh?: number | null;
  regularMarketOpen?: number | null;
  regularMarketPreviousClose?: number | null;
  fiftyTwoWeekLow?: number | null;
  fiftyTwoWeekHigh?: number | null;
  fiftyDayAverage?: number | null;
  twoHundredDayAverage?: number | null;
  marketCap?: number | null;
  fetchedAt?: string;
}
