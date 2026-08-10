// src/features/currency/hooks/useCurrencyQueries.ts
import { useQuery } from "@tanstack/react-query";
import { currencyService } from "@features/currency/services/currency.service";
import type { SupportedCurrency } from "@features/currency/types/currency.types";

// ===== Query Keys =====

export const CRYPTO_PRICE_KEY = (symbol: string, currency: SupportedCurrency) =>
  ["currency", "crypto", symbol.toUpperCase(), currency] as const;

export const CRYPTO_SYMBOLS_KEY = ["currency", "crypto", "symbols"] as const;

export const STOCK_PRICE_KEY = (symbol: string) =>
  ["currency", "stock", symbol.toUpperCase()] as const;

export const STOCK_SEARCH_KEY = (query: string) =>
  ["currency", "stock", "search", query] as const;

export const STOCK_RESOLVE_KEY = (query: string) =>
  ["currency", "stock", "resolve", query] as const;

// ===== Crypto Hooks =====

/**
 * Fetches current price for a crypto symbol.
 * Backend caches for 2 h, so staleTime is aligned to that.
 *
 * @example
 * const { data: btcPrice } = useCryptoPriceQuery("BTC", "idr");
 */
export function useCryptoPriceQuery(
  symbol: string,
  currency: SupportedCurrency = "idr"
) {
  return useQuery({
    queryKey: CRYPTO_PRICE_KEY(symbol, currency),
    queryFn: () => currencyService.getCryptoPrice(symbol, currency),
    enabled: !!symbol,
    staleTime: 2 * 60 * 60 * 1000, // 2 h — mirrors backend Redis TTL
    retry: 1,
  });
}

/**
 * Returns the full list of supported CoinGecko symbols.
 * Cached 30 days on the backend; use for autocomplete / symbol pickers.
 */
export function useCryptoSymbolsQuery() {
  return useQuery({
    queryKey: CRYPTO_SYMBOLS_KEY,
    queryFn: currencyService.getCryptoSymbols,
    staleTime: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
}

// ===== Stock Hooks =====

/**
 * Fetches current price for a stock symbol via Yahoo Finance.
 * Symbol can include exchange suffix (e.g. "BBCA.JK") or be bare (e.g. "AAPL").
 * Backend caches for 2 h.
 *
 * @example
 * const { data: bbcaPrice } = useStockPriceQuery("BBCA.JK");
 */
export function useStockPriceQuery(symbol: string) {
  return useQuery({
    queryKey: STOCK_PRICE_KEY(symbol),
    queryFn: () => currencyService.getStockPrice(symbol),
    enabled: !!symbol,
    staleTime: 2 * 60 * 60 * 1000, // 2 h
    retry: 1,
  });
}

/**
 * Search for stocks by name or partial ticker.
 * Debounce the query in the component before calling this hook.
 * The query must be at least 2 chars to enable the request.
 *
 * @example
 * const { data: results } = useStockSearchQuery("Toyota");
 */
export function useStockSearchQuery(query: string) {
  return useQuery({
    queryKey: STOCK_SEARCH_KEY(query),
    queryFn: () => currencyService.searchStock(query),
    enabled: query.trim().length >= 2,
    staleTime: 5 * 60 * 1000, // 5 min
  });
}

/**
 * Resolves a company name to a stock price.
 * - If there is exactly one match, `data.price` is populated immediately.
 * - If there are multiple matches, `data.price` is null — present the
 *   `data.matches` list to the user, then call `useStockPriceQuery` with
 *   the chosen ticker.
 *
 * @example
 * const { data } = useStockResolveQuery("Bank Central Asia");
 * if (data?.price) { ... }          // single unambiguous match
 * if (data?.matches.length > 1) {}  // let user pick
 */
export function useStockResolveQuery(query: string) {
  return useQuery({
    queryKey: STOCK_RESOLVE_KEY(query),
    queryFn: () => currencyService.resolveStock(query),
    enabled: query.trim().length >= 2,
    staleTime: 5 * 60 * 1000, // 5 min
    retry: 1,
  });
}
