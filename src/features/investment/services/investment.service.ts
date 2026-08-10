// src/features/investment/services/investment.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  CreateInstrumentPayload,
  UpdateInstrumentPayload,
  Instrument,
  InstrumentResponse,
  InstrumentsResponse,
  CreateInstrumentTxPayload,
  UpdateInstrumentTxPayload,
  InstrumentTx,
  InstrumentTxResponse,
  InstrumentTxsResponse,
} from "@features/investment/types/investment.types";

export const investmentService = {
  // ===== Instruments =====

  listInstruments: async (): Promise<Instrument[]> => {
    try {
      const { data } = await axiosInstance.get<InstrumentsResponse>(
        "/investment/instruments"
      );
      return data.instruments;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch instruments."), { cause: err });
    }
  },

  getInstrument: async (id: number): Promise<Instrument> => {
    try {
      const { data } = await axiosInstance.get<InstrumentResponse>(
        `/investment/instruments/${id}`
      );
      return data.instrument;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch instrument."), { cause: err });
    }
  },

  createInstrument: async (payload: CreateInstrumentPayload): Promise<Instrument> => {
    try {
      const { data } = await axiosInstance.post<InstrumentResponse>(
        "/investment/instruments",
        payload
      );
      return data.instrument;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to create instrument."), { cause: err });
    }
  },

  updateInstrument: async (
    id: number,
    payload: UpdateInstrumentPayload
  ): Promise<Instrument> => {
    try {
      const { data } = await axiosInstance.patch<InstrumentResponse>(
        `/investment/instruments/${id}`,
        payload
      );
      return data.instrument;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update instrument."), { cause: err });
    }
  },

  deleteInstrument: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/investment/instruments/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to delete instrument."), { cause: err });
    }
  },

  // ===== Instrument Transactions =====

  listInstrumentTxs: async (instrumentId: number): Promise<InstrumentTx[]> => {
    try {
      const { data } = await axiosInstance.get<InstrumentTxsResponse>(
        `/investment/instruments/${instrumentId}/transactions`
      );
      return data.transactions;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch transactions."), { cause: err });
    }
  },

  getInstrumentTx: async (txId: number): Promise<InstrumentTx> => {
    try {
      const { data } = await axiosInstance.get<InstrumentTxResponse>(
        `/investment/transactions/${txId}`
      );
      return data.transaction;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch transaction."), { cause: err });
    }
  },

  createInstrumentTx: async (
    instrumentId: number,
    payload: CreateInstrumentTxPayload
  ): Promise<InstrumentTx> => {
    try {
      const { data } = await axiosInstance.post<InstrumentTxResponse>(
        `/investment/instruments/${instrumentId}/transactions`,
        payload
      );
      return data.transaction;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to create transaction."), { cause: err });
    }
  },

  updateInstrumentTx: async (
    txId: number,
    payload: UpdateInstrumentTxPayload
  ): Promise<InstrumentTx> => {
    try {
      const { data } = await axiosInstance.patch<InstrumentTxResponse>(
        `/investment/transactions/${txId}`,
        payload
      );
      return data.transaction;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update transaction."), { cause: err });
    }
  },

  listRecentTransactions: async (): Promise<(InstrumentTx & { instrument?: Instrument })[]> => {
    try {
      const { data } = await axiosInstance.get<{ transactions: (InstrumentTx & { instrument?: Instrument })[] }>(
        "/investment/transactions/recent"
      );
      return data.transactions;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch recent transactions."), { cause: err });
    }
  },

  deleteInstrumentTx: async (txId: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/investment/transactions/${txId}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to delete transaction."), { cause: err });
    }
  },
};
