// src/features/investment/components/AddTxModal.tsx
import { useState, useMemo, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Calculator, Percent, AlertCircle } from "lucide-react";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import {
  useCreateInstrumentTxMutation,
  useInstrumentTxsQuery,
} from "@features/investment/hooks/useInvestmentQueries";
import {
  useCryptoPriceQuery,
  useStockPriceQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import type { Instrument, TxType } from "@features/investment/types/investment.types";
import { formatIDR, formatThousand, parseThousand } from "@utils/format";
import { toast } from "@lib/toast";

interface AddTxModalProps {
  open: boolean;
  onClose: () => void;
  instrument: Instrument | null;
}

const QUICK_PERCENTS = [25, 50, 75, 100];

export default function AddTxModal({ open, onClose, instrument }: AddTxModalProps) {
  const queryClient = useQueryClient();
  const createTx = useCreateInstrumentTxMutation();

  const [type, setType] = useState<TxType>("buy");
  const [price, setPrice] = useState("");
  const [nominal, setNominal] = useState("");
  const [quantity, setQuantity] = useState("");
  const [sellPercent, setSellPercent] = useState<number>(100);
  const [fee, setFee] = useState("0");
  const today = new Date().toISOString().split("T")[0];
  const [txDate, setTxDate] = useState(today);
  const [notes, setNotes] = useState("");

  const isCrypto = instrument?.type === "crypto";
  const { data: txs = [] } = useInstrumentTxsQuery(instrument?.id || 0);
  const { data: cryptoQuote } = useCryptoPriceQuery(
    isCrypto && instrument ? instrument.symbol : "",
    "idr"
  );
  const { data: stockQuote } = useStockPriceQuery(!isCrypto && instrument ? instrument.symbol : "");

  // Calculate owned quantity
  const availableQty = useMemo(() => {
    let buy = 0;
    let sell = 0;
    for (const tx of txs) {
      const q = parseFloat(tx.quantity) || 0;
      if (tx.type === "buy") buy += q;
      else sell += q;
    }
    return Math.max(0, buy - sell);
  }, [txs]);

  // Pre-fill latest price when modal opens
  useEffect(() => {
    if (open && instrument) {
      const livePrice = isCrypto ? cryptoQuote?.price : stockQuote?.price;
      if (livePrice && livePrice > 0 && !price) {
        setPrice(livePrice.toString());
      }
    }
  }, [open, instrument, isCrypto, cryptoQuote, stockQuote, price]);

  // When switching to sell or clicking quick percent, recalculate sell qty & nominal
  const handlePercentChange = (pct: number) => {
    setSellPercent(pct);
    const p = parseFloat(price) || (isCrypto ? cryptoQuote?.price : stockQuote?.price) || 0;
    const targetQty = (availableQty * pct) / 100;
    setQuantity(targetQty.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));

    if (p > 0) {
      setNominal(Math.round(targetQty * p).toString());
    }
  };

  const handlePriceInput = (val: string) => {
    const raw = parseThousand(val);
    setPrice(raw);
    const p = parseFloat(raw);
    const nom = parseFloat(nominal);
    const q = parseFloat(quantity);

    if (p > 0 && nom > 0) {
      const newQty = nom / p;
      setQuantity(newQty.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));
      if (type === "sell" && availableQty > 0) {
        setSellPercent(Math.min(100, Math.round((newQty / availableQty) * 100)));
      }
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
      const newQty = nom / p;
      setQuantity(newQty.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 8 }));
      if (type === "sell" && availableQty > 0) {
        setSellPercent(Math.min(100, Math.round((newQty / availableQty) * 100)));
      }
    }
  };

  const handleQuantityInput = (val: string) => {
    const raw = parseThousand(val);
    setQuantity(raw);
    const q = parseFloat(raw);
    const p = parseFloat(price);

    if (q > 0 && p > 0) {
      setNominal(Math.round(q * p).toString());
      if (type === "sell" && availableQty > 0) {
        setSellPercent(Math.min(100, Math.round((q / availableQty) * 100)));
      }
    }
  };

  const handleFeeInput = (val: string) => {
    setFee(parseThousand(val));
  };

  if (!instrument) return null;

  const handleSubmit = () => {
    const qtyNum =
      parseFloat(quantity) ||
      (parseFloat(nominal) > 0 && parseFloat(price) > 0
        ? parseFloat(nominal) / parseFloat(price)
        : 0);
    const priceNum = parseFloat(price);

    if (!qtyNum || isNaN(priceNum) || priceNum <= 0) {
      toast.error("Nominal uang / kuantitas dan harga satuan wajib diisi dengan benar");
      return;
    }

    if (type === "sell" && qtyNum > availableQty + 0.00000001) {
      toast.error(
        `Kuantitas jual (${qtyNum}) melebihi jumlah aset yang dimiliki (${availableQty})`
      );
      return;
    }

    createTx.mutate(
      {
        instrumentId: instrument.id,
        payload: {
          type,
          quantity: qtyNum,
          price: priceNum,
          fee: parseFloat(fee) || 0,
          transactionDate: txDate,
          notes: notes.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["investment"] });
          queryClient.invalidateQueries({ queryKey: ["wealth"] });
          toast.success(`Transaksi ${type === "buy" ? "beli" : "jual"} berhasil dicatat`);
          onClose();
          setQuantity("");
          setNominal("");
          setPrice("");
          setNotes("");
          setSellPercent(100);
        },
        onError: (err) => toast.error(err.message),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Catat Transaksi — ${instrument.symbol}`}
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
            disabled={createTx.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {createTx.isPending ? "Menyimpan..." : "Simpan Transaksi"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Type & Date */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Tipe Transaksi">
            <select
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              value={type}
              onChange={(e) => {
                const newType = e.target.value as TxType;
                setType(newType);
                if (newType === "sell" && availableQty > 0) {
                  handlePercentChange(100);
                }
              }}
            >
              <option value="buy" className="bg-slate-900 text-white">Beli (Buy)</option>
              <option value="sell" className="bg-slate-900 text-white">Jual (Sell)</option>
            </select>
          </FormField>
          <FormField label="Tanggal Transaksi">
            <input
              type="date"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
            />
          </FormField>
        </div>

        {/* Sell Holdings Context Banner & Slider */}
        {type === "sell" && (
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-[var(--text-h)]">
                <AlertCircle size={15} className="text-sky-400" />
                <span>Aset Dimiliki:</span>
                <strong>
                  {availableQty.toLocaleString("id-ID", { maximumFractionDigits: 6 })}{" "}
                  {instrument.symbol}
                </strong>
              </div>
              {parseFloat(price) > 0 && (
                <span className="text-[11px] text-slate-400 font-medium">
                  Nilai: {formatIDR(availableQty * parseFloat(price))}
                </span>
              )}
            </div>

            {/* Slider & Quick Percentage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  Porsi Jual (% dari kepemilikan):
                </span>
                <div className="flex items-center gap-1 rounded-xl bg-[var(--glass-bg)] border border-[var(--glass-border)] px-2.5 py-0.5 text-xs font-black text-sky-400">
                  <span>{sellPercent}%</span>
                  <Percent size={11} />
                </div>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={sellPercent}
                onChange={(e) => handlePercentChange(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />

              {/* Quick Percent Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {QUICK_PERCENTS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handlePercentChange(pct)}
                    className={`rounded-xl border py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      sellPercent === pct
                        ? "border-sky-400/50 bg-sky-500/20 text-sky-300 shadow-sm"
                        : "border-[var(--glass-border)] bg-[var(--glass-bg)] text-slate-400 hover:text-[var(--text-h)]"
                    }`}
                  >
                    {pct === 100 ? "100% (MAX)" : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Price & Nominal Formatted Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label={`Harga ${type === "buy" ? "Beli" : "Jual"} Asset`}>
            <input
              type="text"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              placeholder="e.g. 10.000"
              value={formatThousand(price)}
              onChange={(e) => handlePriceInput(e.target.value)}
            />
          </FormField>
          <FormField label={`Nominal ${type === "buy" ? "Beli" : "Jual"} (Rp)`}>
            <input
              type="text"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              placeholder="e.g. 1.000.000"
              value={formatThousand(nominal)}
              onChange={(e) => handleNominalInput(e.target.value)}
            />
          </FormField>
        </div>

        {/* Quantity & Fee Formatted Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Jumlah / Qty (Otomatis)">
            <div className="relative">
              <input
                type="text"
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                placeholder="Nominal ÷ Harga"
                value={formatThousand(quantity)}
                onChange={(e) => handleQuantityInput(e.target.value)}
              />
              <Calculator size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </FormField>

          <FormField label="Fee Transaksi (Rp)">
            <input
              type="text"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
              placeholder="0"
              value={formatThousand(fee)}
              onChange={(e) => handleFeeInput(e.target.value)}
            />
          </FormField>
        </div>

        {/* Dynamic Calculation Info Box */}
        {parseFloat(nominal) > 0 && parseFloat(price) > 0 && (
          <div className="rounded-xl bg-sky-500/15 border border-sky-500/30 px-3.5 py-2.5 text-[11px] text-slate-200">
            💡 <strong>Kalkulasi {type === "buy" ? "Beli" : "Jual"}:</strong> Total{" "}
            <strong>Rp {parseFloat(nominal).toLocaleString("id-ID")}</strong> di harga{" "}
            <strong>Rp {parseFloat(price).toLocaleString("id-ID")}</strong> ={" "}
            <strong>
              {parseFloat(quantity || "0").toLocaleString("id-ID", { maximumFractionDigits: 8 })} unit
            </strong>
            .
          </div>
        )}

        <FormField label="Catatan Tambahan">
          <input
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
            placeholder="e.g. Monthly DCA / Profit taking"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>
      </div>
    </Modal>
  );
}
