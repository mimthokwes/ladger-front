// src/features/investment/hooks/useInvestmentQueries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { investmentService } from "@features/investment/services/investment.service";
import type {
  CreateInstrumentPayload,
  UpdateInstrumentPayload,
  CreateInstrumentTxPayload,
  UpdateInstrumentTxPayload,
} from "@features/investment/types/investment.types";

// ===== Query Keys =====
export const INVESTMENT_ROOT_KEY = ["investment"] as const;
export const INSTRUMENTS_KEY = ["investment", "instruments"] as const;
export const INSTRUMENT_KEY = (id: number) =>
  ["investment", "instruments", id] as const;
export const INSTRUMENT_TXS_KEY = (instrumentId: number) =>
  ["investment", "instruments", instrumentId, "transactions"] as const;
export const RECENT_TXS_KEY = ["investment", "transactions", "recent"] as const;
export const INSTRUMENT_TX_KEY = (txId: number) =>
  ["investment", "transactions", txId] as const;

// ===== Instrument Hooks =====

export function useInstrumentsQuery() {
  return useQuery({
    queryKey: INSTRUMENTS_KEY,
    queryFn: investmentService.listInstruments,
  });
}

export function useInstrumentQuery(id: number) {
  return useQuery({
    queryKey: INSTRUMENT_KEY(id),
    queryFn: () => investmentService.getInstrument(id),
    enabled: !!id,
  });
}

export function useCreateInstrumentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInstrumentPayload) =>
      investmentService.createInstrument(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

export function useUpdateInstrumentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateInstrumentPayload }) =>
      investmentService.updateInstrument(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

export function useDeleteInstrumentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => investmentService.deleteInstrument(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.removeQueries({ queryKey: INSTRUMENT_KEY(id) });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

// ===== Instrument Transaction Hooks =====

export function useInstrumentTxsQuery(instrumentId: number) {
  return useQuery({
    queryKey: INSTRUMENT_TXS_KEY(instrumentId),
    queryFn: () => investmentService.listInstrumentTxs(instrumentId),
    enabled: !!instrumentId,
  });
}

export function useInstrumentTxQuery(txId: number) {
  return useQuery({
    queryKey: INSTRUMENT_TX_KEY(txId),
    queryFn: () => investmentService.getInstrumentTx(txId),
    enabled: !!txId,
  });
}

export function useCreateInstrumentTxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      instrumentId,
      payload,
    }: {
      instrumentId: number;
      payload: CreateInstrumentTxPayload;
    }) => investmentService.createInstrumentTx(instrumentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

export function useUpdateInstrumentTxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      txId,
      payload,
    }: {
      txId: number;
      payload: UpdateInstrumentTxPayload;
    }) => investmentService.updateInstrumentTx(txId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

export function useDeleteInstrumentTxMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ txId }: { txId: number; instrumentId: number }) =>
      investmentService.deleteInstrumentTx(txId),
    onSuccess: (_, { txId }) => {
      queryClient.invalidateQueries({ queryKey: INVESTMENT_ROOT_KEY });
      queryClient.removeQueries({ queryKey: INSTRUMENT_TX_KEY(txId) });
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
    },
  });
}

export function useRecentTransactionsQuery() {
  return useQuery({
    queryKey: RECENT_TXS_KEY,
    queryFn: investmentService.listRecentTransactions,
  });
}
