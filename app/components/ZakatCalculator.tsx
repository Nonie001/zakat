"use client";

import { useState, useEffect, useCallback } from "react";

// ===================== Types =====================
type TabKey = "mal" | "fitrah" | "gold" | "trade";

interface GoldPriceData {
  pricePerGram: number;
  updatedAt: string;
  source: string;
  error?: string;
}

// ===================== Constants =====================
const NISAB_GOLD_GRAMS = 85;
const ZAKAT_RATE = 0.025;
const DEFAULT_FITRAH_RATE = 40;

// ===================== Icons (consistent w-4 h-4) =====================
function IconWallet() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M12 3a9 9 0 108.5 12A7 7 0 0112 3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGold() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M5 16l2-8h4l2 8M11 16l2-8h4l2 8M3 16h18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconStore() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M3 9l1.5-5h15L21 9M3 9h18v1a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0V9zM5 13v7h14v-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M1 4v6h6M23 20v-6h-6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "mal", label: "ซะกาตมาล", icon: <IconWallet /> },
  { key: "fitrah", label: "ฟิตเราะห์", icon: <IconMoon /> },
  { key: "gold", label: "ทองคำ", icon: <IconGold /> },
  { key: "trade", label: "การค้า", icon: <IconStore /> },
];

// ===================== Helpers =====================
function formatNumber(n: number): string {
  return n.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseInput(val: string): number {
  const n = parseFloat(val.replace(/,/g, ""));
  return isNaN(n) ? 0 : n;
}

// ===================== Input Component =====================
function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode = "decimal",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "decimal" | "numeric" | "text";
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1.5">{label}</label>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg text-sm bg-gray-50 border border-gray-200 text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 placeholder:text-gray-300"
      />
    </div>
  );
}

// ===================== Info Box =====================
function InfoBox({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "gold" | "warning" }) {
  const styles = {
    default: "bg-emerald-50 border-emerald-100 text-emerald-700",
    gold: "bg-amber-50 border-amber-100 text-amber-700",
    warning: "bg-amber-50 border-amber-200 text-amber-700",
  };
  return (
    <div className={`text-xs px-3 py-2.5 rounded-lg border ${styles[variant]}`}>
      {children}
    </div>
  );
}

// ===================== Result Card =====================
function ResultCard({
  amount,
  meetsNisab,
  nisabAmount,
  label,
}: {
  amount: number;
  meetsNisab: boolean;
  nisabAmount?: number;
  label?: string;
}) {
  if (!meetsNisab && nisabAmount !== undefined) {
    return (
      <div className="mt-5 rounded-lg p-4 text-center bg-amber-50 border border-amber-100">
        <p className="text-sm font-medium text-amber-700">ทรัพย์สินยังไม่ถึงนิศอบ</p>
        <p className="text-xs text-amber-600 mt-1">นิศอบ = {formatNumber(nisabAmount)} บาท</p>
      </div>
    );
  }

  if (amount <= 0) return null;

  return (
    <div className="mt-5 rounded-lg p-5 text-center bg-emerald-600">
      <p className="text-emerald-200/80 text-xs mb-2">{label || "ยอดซะกาตที่ต้องจ่าย"}</p>
      <p className="text-2xl font-bold text-white mb-3">฿{formatNumber(amount)}</p>
      <a href="#payment" className="inline-block px-5 py-2 rounded-md text-sm font-medium bg-white text-emerald-700 hover:bg-emerald-50 transition">
        ชำระซะกาต →
      </a>
    </div>
  );
}

// ===================== Tab: Zakat Mal =====================
function ZakatMalTab({ goldPrice }: { goldPrice: number | null }) {
  const [savings, setSavings] = useState("");
  const [investments, setInvestments] = useState("");
  const [debts, setDebts] = useState("");

  const totalWealth = parseInput(savings) + parseInput(investments) - parseInput(debts);
  const nisab = goldPrice ? goldPrice * NISAB_GOLD_GRAMS : 0;
  const meetsNisab = nisab > 0 && totalWealth >= nisab;
  const zakatAmount = meetsNisab ? totalWealth * ZAKAT_RATE : 0;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 leading-relaxed">
        ซะกาตมาล คือซะกาตจากทรัพย์สินที่ครอบครองครบ 1 ปีฮิจเราะห์ และมีมูลค่าไม่ต่ำกว่า <strong className="text-gray-700">นิศอบ</strong> (ทองคำ 85 กรัม) อัตรา <strong className="text-gray-700">2.5%</strong>
      </p>

      {goldPrice && (
        <InfoBox variant="gold">
          ราคาทอง: ฿{formatNumber(goldPrice)}/กรัม | นิศอบ = <strong>฿{formatNumber(nisab)}</strong>
        </InfoBox>
      )}

      <Input label="เงินออม / เงินฝากธนาคาร (บาท)" value={savings} onChange={setSavings} placeholder="เช่น 100,000" />
      <Input label="การลงทุน / สินทรัพย์อื่น (บาท)" value={investments} onChange={setInvestments} placeholder="เช่น 50,000" />
      <Input label="หนี้สิน / ภาระผูกพัน (บาท)" value={debts} onChange={setDebts} placeholder="เช่น 10,000" />

      {totalWealth > 0 && (
        <InfoBox>ทรัพย์สินสุทธิ: <strong>฿{formatNumber(totalWealth)}</strong></InfoBox>
      )}

      <ResultCard amount={zakatAmount} meetsNisab={meetsNisab} nisabAmount={nisab > 0 ? nisab : undefined} />
    </div>
  );
}

// ===================== Tab: Zakat Fitrah =====================
function ZakatFitrahTab() {
  const [persons, setPersons] = useState("1");
  const [rate, setRate] = useState(DEFAULT_FITRAH_RATE.toString());

  const personCount = Math.max(0, Math.floor(parseInput(persons)));
  const rateNum = parseInput(rate);
  const total = personCount * rateNum;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 leading-relaxed">
        ซะกาตฟิตเราะห์ เป็นซะกาตที่จ่ายในเดือนรอมฎอน โดยหัวหน้าครัวเรือนจ่ายให้ทุกคนในปกครอง อัตราปกติ <strong className="text-gray-700">{DEFAULT_FITRAH_RATE} บาท/คน</strong>
      </p>

      <Input label="จำนวนคนในครัวเรือน" value={persons} onChange={setPersons} type="number" inputMode="numeric" />
      <Input label="อัตราซะกาตฟิตเราะห์ (บาท/คน)" value={rate} onChange={setRate} />

      {personCount > 0 && (
        <InfoBox>{personCount} คน × ฿{formatNumber(rateNum)} = <strong>฿{formatNumber(total)}</strong></InfoBox>
      )}

      <ResultCard amount={total} meetsNisab={true} label="ยอดซะกาตฟิตเราะห์ทั้งหมด" />
    </div>
  );
}

// ===================== Tab: Zakat Gold =====================
function ZakatGoldTab({ goldPrice, loading }: { goldPrice: number | null; loading: boolean }) {
  const [weight, setWeight] = useState("");

  const weightNum = parseInput(weight);
  const meetsNisab = weightNum >= NISAB_GOLD_GRAMS;
  const zakatGrams = meetsNisab ? weightNum * ZAKAT_RATE : 0;
  const zakatBaht = goldPrice ? zakatGrams * goldPrice : 0;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 leading-relaxed">
        ซะกาตทองคำ จ่ายเมื่อครอบครองทองคำตั้งแต่ <strong className="text-gray-700">{NISAB_GOLD_GRAMS} กรัม</strong> ขึ้นไป ครบ 1 ปีฮิจเราะห์ อัตรา <strong className="text-gray-700">2.5%</strong>
      </p>

      <InfoBox variant="gold">
        {loading ? "กำลังดึงราคาทองคำ..." : goldPrice ? <>ราคาทองคำวันนี้: <strong>฿{formatNumber(goldPrice)}/กรัม</strong></> : <span className="text-red-600">ไม่สามารถดึงราคาทองคำได้</span>}
      </InfoBox>

      <Input label="น้ำหนักทองคำที่ครอบครอง (กรัม)" value={weight} onChange={setWeight} placeholder="เช่น 100" />

      {weightNum > 0 && (
        <InfoBox>
          ทองคำ: <strong>{formatNumber(weightNum)} กรัม</strong>
          {meetsNisab ? <> — ซะกาต 2.5% = <strong>{formatNumber(zakatGrams)} กรัม</strong>{goldPrice && ` ≈ ฿${formatNumber(zakatBaht)}`}</> : ` — ยังไม่ถึงนิศอบ (${NISAB_GOLD_GRAMS} กรัม)`}
        </InfoBox>
      )}

      <ResultCard amount={zakatBaht} meetsNisab={meetsNisab} nisabAmount={goldPrice ? goldPrice * NISAB_GOLD_GRAMS : undefined} label={`ซะกาตทองคำ (${formatNumber(zakatGrams)} กรัม)`} />
    </div>
  );
}

// ===================== Tab: Zakat Trade =====================
function ZakatTradeTab({ goldPrice }: { goldPrice: number | null }) {
  const [merchandise, setMerchandise] = useState("");
  const [cash, setCash] = useState("");
  const [receivables, setReceivables] = useState("");
  const [debts, setDebts] = useState("");

  const totalAssets = parseInput(merchandise) + parseInput(cash) + parseInput(receivables) - parseInput(debts);
  const nisab = goldPrice ? goldPrice * NISAB_GOLD_GRAMS : 0;
  const meetsNisab = nisab > 0 && totalAssets >= nisab;
  const zakatAmount = meetsNisab ? totalAssets * ZAKAT_RATE : 0;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 leading-relaxed">
        ซะกาตการค้า จ่ายจากทรัพย์สินที่ใช้ในการค้าขาย เมื่อครบรอบ 1 ปีฮิจเราะห์ และมูลค่าสุทธิถึงนิศอบ อัตรา <strong className="text-gray-700">2.5%</strong>
      </p>

      {goldPrice && (
        <InfoBox variant="gold">นิศอบ = <strong>฿{formatNumber(nisab)}</strong> (ทองคำ 85 กรัม × ฿{formatNumber(goldPrice)})</InfoBox>
      )}

      <Input label="มูลค่าสินค้า / สต๊อก (บาท)" value={merchandise} onChange={setMerchandise} placeholder="เช่น 200,000" />
      <Input label="เงินสดจากธุรกิจ (บาท)" value={cash} onChange={setCash} placeholder="เช่น 50,000" />
      <Input label="ลูกหนี้การค้า (บาท)" value={receivables} onChange={setReceivables} placeholder="เช่น 30,000" />
      <Input label="หนี้สินธุรกิจ (บาท)" value={debts} onChange={setDebts} placeholder="เช่น 20,000" />

      {(parseInput(merchandise) > 0 || parseInput(cash) > 0) && (
        <InfoBox>ทรัพย์สินการค้าสุทธิ: <strong>฿{formatNumber(totalAssets)}</strong></InfoBox>
      )}

      <ResultCard amount={zakatAmount} meetsNisab={meetsNisab} nisabAmount={nisab > 0 ? nisab : undefined} />
    </div>
  );
}

// ===================== Main Calculator =====================
export default function ZakatCalculator() {
  const [activeTab, setActiveTab] = useState<TabKey>("mal");
  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [goldLoading, setGoldLoading] = useState(true);

  const fetchGoldPrice = useCallback(async () => {
    setGoldLoading(true);
    try {
      const res = await fetch("/api/gold-price");
      const data: GoldPriceData = await res.json();
      setGoldPrice(data.pricePerGram);
    } catch {
      setGoldPrice(null);
    } finally {
      setGoldLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoldPrice();
  }, [fetchGoldPrice]);

  return (
    <section id="calculator" className="py-10 px-4 bg-white">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
            เครื่องคำนวณ
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">คำนวณซะกาตของคุณ</h2>
          <p className="text-sm text-emerald-700/40 font-amiri">احسب زكاتك</p>
          <p className="text-sm text-gray-500 mt-3">เลือกประเภทซะกาตแล้วกรอกข้อมูล</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-lg">
          {/* Tabs */}
          <div className="flex border-b border-gray-100 bg-gray-50">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 min-w-0 px-2 py-4 text-xs font-medium transition relative ${
                  activeTab === tab.key ? "bg-white text-emerald-700" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {activeTab === tab.key && <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-emerald-600 rounded-full" />}
                <span className="block mb-1">{tab.icon}</span>
                <span className="block">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "mal" && <ZakatMalTab goldPrice={goldPrice} />}
            {activeTab === "fitrah" && <ZakatFitrahTab />}
            {activeTab === "gold" && <ZakatGoldTab goldPrice={goldPrice} loading={goldLoading} />}
            {activeTab === "trade" && <ZakatTradeTab goldPrice={goldPrice} />}
          </div>
        </div>

        {/* Refresh gold price */}
        <div className="mt-6 text-center">
          <button
            onClick={fetchGoldPrice}
            disabled={goldLoading}
            className="inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-full bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100 transition disabled:opacity-50"
          >
            {goldLoading ? "กำลังโหลด..." : <><IconRefresh /> รีเฟรชราคาทองคำ</>}
          </button>
        </div>
      </div>
    </section>
  );
}
