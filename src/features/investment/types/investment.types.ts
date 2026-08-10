// src/features/investment/types/investment.types.ts

// ===== Instruments =====

export type InstrumentType =
  | "stock"
  | "crypto"
  | "bond"
  | "mutual_fund"
  | "etf"
  | "other";

export interface Instrument {
  id: number;
  userId: number;
  symbol: string;
  name: string;
  type: InstrumentType;
}

export interface CreateInstrumentPayload {
  symbol: string;
  name: string;
  type: InstrumentType;
}

export interface UpdateInstrumentPayload {
  symbol?: string;
  name?: string;
  type?: InstrumentType;
}

export interface InstrumentResponse {
  instrument: Instrument;
}

export interface InstrumentsResponse {
  instruments: Instrument[];
}

// ===== Instrument Transactions =====

export type TxType = "buy" | "sell";

export interface InstrumentTx {
  id: number;
  instrumentId: number;
  type: TxType;
  /** Decimal(20,8) — serialised as string by Prisma; parse with Number() when needed. */
  quantity: string;
  /** Decimal(15,2) — serialised as string by Prisma. */
  price: string;
  /** Decimal(15,2) — serialised as string by Prisma. */
  fee: string;
  /** ISO-8601 date string (YYYY-MM-DD) from @db.Date column. */
  transactionDate: string;
  notes?: string | null;
  instrument?: Instrument;
}

export interface CreateInstrumentTxPayload {
  type: TxType;
  quantity: number;
  price: number;
  fee: number;
  /** YYYY-MM-DD */
  transactionDate: string;
  notes?: string;
}

export interface UpdateInstrumentTxPayload {
  type?: TxType;
  quantity?: number;
  price?: number;
  fee?: number;
  transactionDate?: string;
  notes?: string;
}

export interface InstrumentTxResponse {
  transaction: InstrumentTx;
}

export interface InstrumentTxsResponse {
  transactions: InstrumentTx[];
}
