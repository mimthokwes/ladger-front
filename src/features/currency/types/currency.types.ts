// src/features/currency/types/currency.types.ts

// ===== Shared =====

/** Currencies supported by the crypto price endpoint. */
export type SupportedCurrency = "idr" | "usd" | "eur" | "sgd";

// ===== Crypto =====

export interface CryptoPriceResult {
  symbol: string;
  price: number;
  /** Percentage change over the last 24 hours; null when unavailable. */
  change24h: number | null;
  changePercent24h?: number | null;
  /** E.g. "IDR", "USD", "EUR", "SGD" */
  currency: Uppercase<SupportedCurrency>;
  source: "coingecko" | "binance" | "fallback";
  /** ISO string — Date is serialised to string by JSON.stringify */
  fetchedAt: string;
}

export interface CryptoSymbol {
  symbol: string;
  id: string;
  name: string;
  /** CoinGecko image URL */
  image: string;
}

export interface CryptoPriceResponse {
  price: CryptoPriceResult;
}

export interface CryptoSymbolsResponse {
  symbols: CryptoSymbol[];
}

// ===== Stock =====

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface StockPriceResult {
  symbol: string;
  /** Actual ticker used to fetch, e.g. "AAPL" or "BBCA.JK" */
  resolvedTicker: string;
  name?: string;
  exchange?: string;
  price: number;
  /** Absolute price change in the last 24 h; null when unavailable. */
  change24h: number | null;
  /** Percentage price change in the last 24 h; null when unavailable. */
  changePercent24h: number | null;
  /** logo.dev URL; null when not available. */
  logoUrl: string | null;
  /** Dynamic — read from Yahoo's response, e.g. "IDR", "USD", "JPY". */
  currency: string;
  source: "yahoo";
  /** ISO string */
  fetchedAt: string;
}

export interface StockPriceResponse {
  price: StockPriceResult;
}

export interface StockSearchResponse {
  matches: StockSearchResult[];
}

/**
 * Response from GET /stock/resolve:
 * - `matches` always present (may be empty).
 * - `price` is populated only when there is exactly one match; otherwise null.
 */
export interface StockResolveResponse {
  matches: StockSearchResult[];
  price: StockPriceResult | null;
}
