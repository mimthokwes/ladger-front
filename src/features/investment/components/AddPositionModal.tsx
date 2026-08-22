// src/features/investment/components/AddPositionModal.tsx
import { useState, useEffect, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Calculator, Search } from "lucide-react";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import {
  useCreateInstrumentMutation,
  useCreateInstrumentTxMutation,
} from "@features/investment/hooks/useInvestmentQueries";
import {
  useCryptoSymbolsQuery,
  useStockSearchQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import type { InstrumentType, TxType } from "@features/investment/types/investment.types";
import { formatThousand, parseThousand } from "@utils/format";
import { toast } from "@lib/toast";

const INSTRUMENT_TYPE_LABELS: Record<InstrumentType, string> = {
  stock: "Saham (Stock)",
  crypto: "Crypto",
  etf: "ETF",
  mutual_fund: "Reksadana",
  bond: "Obligasi (Bond)",
  other: "Lainnya",
};

interface AddPositionModalProps {
  open: boolean;
  onClose: () => void;
  initialData?: {
    symbol?: string;
    name?: string;
    type?: string;
  } | null;
}

export default function AddPositionModal({ open, onClose, initialData }: AddPositionModalProps) {
  const queryClient = useQueryClient();
  const createInstrument = useCreateInstrumentMutation();
  const createTx = useCreateInstrumentTxMutation();

  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<InstrumentType>("stock");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Search queries for autocomplete
  const { data: cryptoSymbols = [] } = useCryptoSymbolsQuery();
  const { data: stockMatches = [] } = useStockSearchQuery(
    symbol.trim().length >= 2 ? symbol.trim() : ""
  );

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Initial Tx fields
  const [addInitialTx, setAddInitialTx] = useState(true);
  const [txType, setTxType] = useState<TxType>("buy");
  const [price, setPrice] = useState("");
  const [nominal, setNominal] = useState("");
  const [quantity, setQuantity] = useState("");
  const [fee, setFee] = useState("0");
  const today = new Date().toISOString().split("T")[0];
  const [txDate, setTxDate] = useState(today);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (initialData) {
      if (initialData.symbol) setSymbol(initialData.symbol);
      if (initialData.name) setName(initialData.name);
      if (initialData.type) {
        const t = initialData.type.toLowerCase();
        if (t === "crypto") setType("crypto");
        else if (t === "stock") setType("stock");
        else if (t in INSTRUMENT_TYPE_LABELS) setType(t as InstrumentType);
      }
    }
  }, [initialData, open]);

  // Autocomplete suggestions (Crypto + Stock)
  const suggestions = useMemo(() => {
    if (!symbol.trim() || symbol.trim().length < 1) return [];
    const q = symbol.trim().toLowerCase();

    const cryptos = cryptoSymbols
      .filter((c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
      .slice(0, 4)
      .map((c) => ({
        symbol: c.symbol.toUpperCase(),
        name: c.name,
        type: "crypto" as InstrumentType,
      }));

    const stocks = stockMatches.slice(0, 4).map((s) => ({
      symbol: s.symbol,
      name: s.name,
      type: "stock" as InstrumentType,
    }));

    return [...cryptos, ...stocks];
  }, [symbol, cryptoSymbols, stockMatches]);

  const handleSelectSuggestion = (item: { symbol: string; name: string; type: InstrumentType }) => {
    setSymbol(item.symbol);
    setName(item.name);
    setType(item.type);
    setShowSuggestions(false);
  };

  // Handlers for bidirectional calculation: Nominal = Qty * Price <-> Qty = Nominal / Price
  const handlePriceInput = (val: string) => {
    const raw = parseThousand(val);
    setPrice(raw);
    const p = parseFloat(raw);
    const nom = parseFloat(nominal);
    const q = parseFloat(quantity);

    if (p > 0 && nom > 0) {
      setQuantity((nom / p).toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));
    } else if (p > 0 && q > 0) {
      setNominal(Math.round(q * p).toString());
    }
  };

  const handleNominalInput = (val: string) => {
    const raw = parseThousand(val);
    setNominal(raw);
    const nom = parseFloat(raw);
    const p = parseFloat(price);

    if (nom > 0 && p > 0) {
      setQuantity((nom / p).toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));
    }
  };

  const handleQuantityInput = (val: string) => {
    const raw = parseThousand(val);
    setQuantity(raw);
    const q = parseFloat(raw);
    const p = parseFloat(price);

    if (q > 0 && p > 0) {
      setNominal(Math.round(q * p).toString());
    }
  };

  const handleFeeInput = (val: string) => {
    setFee(parseThousand(val));
  };

  const reset = () => {
    setSymbol("");
    setName("");
    setType("stock");
    setQuantity("");
    setPrice("");
    setNominal("");
    setFee("0");
    setShowSuggestions(false);
  };

  const handleSubmit = () => {
    if (!symbol.trim() || !name.trim()) {
      toast.error("Symbol dan nama instrumen wajib diisi");
      return;
    }

    const calculatedQty =
      parseFloat(quantity) ||
      (parseFloat(nominal) > 0 && parseFloat(price) > 0
        ? parseFloat(nominal) / parseFloat(price)
        : 0);
    const unitPrice = parseFloat(price);

    createInstrument.mutate(
      { symbol: symbol.trim().toUpperCase(), name: name.trim(), type },
      {
        onSuccess: (newInst) => {
          if (addInitialTx && calculatedQty > 0 && unitPrice >= 0) {
            createTx.mutate(
              {
                instrumentId: newInst.id,
                payload: {
                  type: txType,
                  quantity: calculatedQty,
                  price: unitPrice,
                  fee: parseFloat(fee) || 0,
                  transactionDate: txDate,
                },
              },
              {
                onSuccess: () => {
                  queryClient.invalidateQueries({ queryKey: ["investment"] });
                  queryClient.invalidateQueries({ queryKey: ["wealth"] });
                  toast.success("Posisi dan transaksi awal berhasil dibuat");
                  onClose();
                  reset();
                },
                onError: () => {
                  queryClient.invalidateQueries({ queryKey: ["investment"] });
                  toast.success("Posisi dibuat (transaksi awal gagal dicatat)");
                  onClose();
                  reset();
                },
              }
            );
          } else {
            queryClient.invalidateQueries({ queryKey: ["investment"] });
            queryClient.invalidateQueries({ queryKey: ["wealth"] });
            toast.success("Posisi investasi baru berhasil dibuat");
            onClose();
            reset();
          }
        },
        onError: (err) => toast.error(err.message),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Aset / Posisi Baru"
      width="max-w-lg"
      footer={
        <>
          <button
            onClick={onClose}
            className="liquid-glass-btn-secondary px-4 py-2 text-xs font-bold text-slate-300 cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={createInstrument.isPending || createTx.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {createInstrument.isPending ? "Menyimpan..." : "Simpan Posisi"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Ticker / Symbol with Autocomplete */}
          <div ref={searchContainerRef} className="relative">
            <FormField label="Ticker / Symbol">
              <div className="relative">
                <input
                  className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs uppercase focus:outline-none"
                  placeholder="e.g. BBCA / BTC / AAPL"
                  value={symbol}
                  onChange={(e) => {
                    setSymbol(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                />
                <Search size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </FormField>

            {/* Dropdown Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                data-lenis-prevent
                className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-48 overflow-y-auto rounded-2xl border border-[var(--glass-border)] bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur-xl"
              >
                <p className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Pilih aset untuk auto-fill
                </p>
                {suggestions.map((item) => (
                  <button
                    key={`${item.type}-${item.symbol}`}
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[8.5px] font-black uppercase ${
                          item.type === "crypto"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="font-bold text-[var(--text-h)]">{item.symbol}</span>
                    </div>
                    <span className="max-w-[130px] truncate text-[10px] text-slate-400 font-medium">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <FormField label="Tipe Instrumen">
            <select
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              value={type}
              onChange={(e) => setType(e.target.value as InstrumentType)}
            >
              {Object.entries(INSTRUMENT_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k} className="bg-slate-900 text-white">
                  {label}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Nama Perusahaan / Aset">
          <input
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
            placeholder="e.g. Bank Central Asia / Apple Inc / Bitcoin"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </FormField>

        {/* Initial Transaction Toggle */}
        <div className="mt-1 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-h)]">Catat Transaksi Beli Awal</span>
            <input
              type="checkbox"
              checked={addInitialTx}
              onChange={(e) => setAddInitialTx(e.target.checked)}
              className="accent-sky-400 w-4 h-4 cursor-pointer"
            />
          </div>

          {addInitialTx && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Tipe Transaksi">
                  <select
                    className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as TxType)}
                  >
                    <option value="buy" className="bg-slate-900 text-white">Beli (Buy)</option>
                    <option value="sell" className="bg-slate-900 text-white">Jual (Sell)</option>
                  </select>
                </FormField>
                <FormField label="Tanggal Transaksi">
                  <input
                    type="date"
                    className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Harga Beli Asset">
                  <input
                    type="text"
                    className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    placeholder="e.g. 10.000"
                    value={formatThousand(price)}
                    onChange={(e) => handlePriceInput(e.target.value)}
                  />
                </FormField>

                <FormField label="Nominal Beli (Rp)">
                  <input
                    type="text"
                    className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    placeholder="e.g. 1.000.000"
                    value={formatThousand(nominal)}
                    onChange={(e) => handleNominalInput(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Jumlah / Qty (Otomatis)">
                  <div className="relative">
                    <input
                      type="text"
                      className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                      placeholder="Nominal ÷ Harga Beli"
                      value={formatThousand(quantity)}
                      onChange={(e) => handleQuantityInput(e.target.value)}
                    />
                    <Calculator size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                </FormField>

                <FormField label="Fee Transaksi (Rp)">
                  <input
                    type="text"
                    className="liquid-glass-input w-full rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                    placeholder="0"
                    value={formatThousand(fee)}
                    onChange={(e) => handleFeeInput(e.target.value)}
                  />
                </FormField>
              </div>

              {parseFloat(nominal) > 0 && parseFloat(price) > 0 && (
                <div className="rounded-xl bg-sky-500/15 border border-sky-500/30 px-3.5 py-2.5 text-[11px] text-slate-200">
                  💡 <strong>Kalkulasi:</strong> Beli seharga <strong>Rp {parseFloat(nominal).toLocaleString("id-ID")}</strong> di harga <strong>Rp {parseFloat(price).toLocaleString("id-ID")}</strong> = <strong>{parseFloat(quantity || "0").toLocaleString("id-ID", { maximumFractionDigits: 8 })} unit</strong>.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
