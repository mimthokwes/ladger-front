// src/features/currency/services/currency.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  SupportedCurrency,
  CryptoPriceResult,
  CryptoPriceResponse,
  CryptoSymbol,
  CryptoSymbolsResponse,
  StockPriceResult,
  StockPriceResponse,
  StockSearchResult,
  StockSearchResponse,
  StockResolveResponse,
} from "@features/currency/types/currency.types";

export const currencyService = {
  // ===== Crypto =====

  /**
   * GET /currency/crypto/:symbol?currency=idr
   * Fetches the current price of a crypto asset from CoinGecko (cached 2 h).
   */
  getCryptoPrice: async (
    symbol: string,
    currency: SupportedCurrency = "idr"
  ): Promise<CryptoPriceResult> => {
    try {
      const { data } = await axiosInstance.get<CryptoPriceResponse>(
        `/currency/crypto/${encodeURIComponent(symbol)}`,
        { params: { currency } }
      );
      return data.price;
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, `Failed to fetch price for ${symbol}.`),
        { cause: err }
      );
    }
  },

  /**
   * GET /currency/crypto/symbols
   * Returns the full list of CoinGecko top-500 symbols (cached 30 days).
   * Useful for autocomplete / symbol pickers.
   */
  getCryptoSymbols: async (): Promise<CryptoSymbol[]> => {
    try {
      const { data } = await axiosInstance.get<CryptoSymbolsResponse>(
        "/currency/crypto/symbols"
      );
      return data.symbols;
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, "Failed to fetch crypto symbols."),
        { cause: err }
      );
    }
  },

  // ===== Stock =====

  /**
   * GET /currency/stock/:symbol
   * Fetches the current price of a stock from Yahoo Finance (cached 2 h).
   * The symbol can include an exchange suffix (e.g. "BBCA.JK") or be bare
   * (e.g. "AAPL"); the backend resolves it automatically.
   */
  getStockPrice: async (symbol: string): Promise<StockPriceResult> => {
    try {
      const { data } = await axiosInstance.get<StockPriceResponse>(
        `/currency/stock/${encodeURIComponent(symbol)}`
      );
      return data.price;
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, `Failed to fetch price for ${symbol}.`),
        { cause: err }
      );
    }
  },

  /**
   * GET /currency/stock/search?q=<query>
   * Returns raw search matches from Yahoo Finance.
   * Always returns a list — use when you want the user to pick from multiple results.
   */
  searchStock: async (query: string): Promise<StockSearchResult[]> => {
    try {
      const { data } = await axiosInstance.get<StockSearchResponse>(
        "/currency/stock/search",
        { params: { q: query } }
      );
      return data.matches;
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, "Stock search failed."),
        { cause: err }
      );
    }
  },

  /**
   * GET /currency/stock/resolve?q=<query>
   * Search by company name and auto-fetch the price when there is exactly
   * one match. When there are multiple matches, `price` will be null and the
   * caller should let the user pick a ticker, then call `getStockPrice`.
   */
  resolveStock: async (
    query: string
  ): Promise<{ matches: StockSearchResult[]; price: StockPriceResult | null }> => {
    try {
      const { data } = await axiosInstance.get<StockResolveResponse>(
        "/currency/stock/resolve",
        { params: { q: query } }
      );
      return { matches: data.matches, price: data.price };
    } catch (err) {
      throw new Error(
        extractErrorMessage(err, "Failed to resolve stock."),
        { cause: err }
      );
    }
  },
};
