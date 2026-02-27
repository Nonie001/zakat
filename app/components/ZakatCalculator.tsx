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
const ZAKAT_RATE = 0.025; // 2.5%
const DEFAULT_FITRAH_RATE = 40; // บาท/คน

const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l5 15h15l-12 9 5 16-13-10-13 10 5-16L0 15h15z' fill='%23ffffff' fill-opacity='0.06'/%3E%3C/svg%3E")`;

// ===================== SVG Icons =====================
function TabIconWallet() {
  return (
    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5z" />
      <path d="M16 12a1 1 0 100 2 1 1 0 000-2z" fill="currentColor" />
      <path d="M3 7l9-4 9 4" />
    </svg>
  );
}

function TabIconMoon() {
  return (
    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a9 9 0 108.5 12A7 7 0 0112 3z" />
      <path d="M16 6l1 2 2 .5-1.5 1.5.3 2-1.8-1-1.8 1 .3-2L13 8.5l2-.5 1-2z" />
    </svg>
  );
}

function TabIconGold() {
  return (
    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 20l-2-6h4l-2 6z" />
      <path d="M14 20l-2-6h4l-2 6z" />
      <path d="M10 14l-2-6h4l-2 6z" />
      <path d="M18 14l-2-6h4l-2 6z" />
      <path d="M2 14h20" />
      <path d="M4 20h16" />
    </svg>
  );
}

function TabIconStore() {
  return (
    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M3 9h18v1a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0V9z" />
      <path d="M5 13v7h14v-7" />
      <path d="M9 20v-5h6v5" />
    </svg>
  );
}

function IconCalculator() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M8 6h8M8 10h8M8 14h3M8 18h3M15 14h1M15 18h1" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg className="w-3.5 h-3.5 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 4v6h6" />
      <path d="M23 20v-6h-6" />
      <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15" />
    </svg>
  );
}

function IconChart() {
  return (
    <svg className="w-3.5 h-3.5 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 20V10M12 20V4M6 20v-6" />
    </svg>
  );
}

function IconWarning() {
  return (
    <svg className="w-4 h-4 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" />
    </svg>
  );
}

function IconGoldCoin() {
  return (
    <svg className="w-4 h-4 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v12M8 10h8M8 14h8" />
    </svg>
  );
}

function IconStar({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
    </svg>
  );
}

const TABS: { key: TabKey; label: string; icon: React.ReactNode; ar: string }[] = [
  { key: "mal", label: "ซากาตมาล", icon: <TabIconWallet />, ar: "زكاة المال" },
  { key: "fitrah", label: "ฟิตเราะห์", icon: <TabIconMoon />, ar: "زكاة الفطر" },
  { key: "gold", label: "ทองคำ", icon: <TabIconGold />, ar: "زكاة الذهب" },
  { key: "trade", label: "การค้า", icon: <TabIconStore />, ar: "زكاة التجارة" },
];

// ===================== Helpers =====================
function formatNumber(n: number): string {
  return n.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseInput(val: string): number {
  const n = parseFloat(val.replace(/,/g, ""));
  return isNaN(n) ? 0 : n;
}

// ===================== Styled Input =====================
function StyledInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode = "decimal",
  min,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "decimal" | "numeric" | "text";
  min?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2" style={{ color: "var(--primary-dark)" }}>
        {label}
      </label>
      <input
        type={type}
        inputMode={inputMode}
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3.5 rounded-xl text-base outline-none transition-all"
        style={{
          border: "2px solid var(--border-light)",
          background: "var(--surface)",
          color: "var(--primary-dark)",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "var(--accent)";
          e.target.style.boxShadow = "0 0 0 3px rgba(200,162,60,0.15)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "var(--border-light)";
          e.target.style.boxShadow = "none";
        }}
      />
    </div>
  );
}

// ===================== Info Box =====================
function InfoBox({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "gold" | "warning" }) {
  const styles = {
    default: { bg: "rgba(13,107,63,0.06)", border: "1px solid rgba(13,107,63,0.12)", color: "var(--primary)" },
    gold: { bg: "rgba(200,162,60,0.08)", border: "1px solid rgba(200,162,60,0.2)", color: "var(--accent-dark)" },
    warning: { bg: "rgba(200,162,60,0.1)", border: "1px solid rgba(200,162,60,0.3)", color: "#7a5c00" },
  };
  const s = styles[variant];
  return (
    <div
      className="text-xs px-4 py-3 rounded-xl flex items-center gap-2"
      style={{ background: s.bg, border: s.border, color: s.color }}
    >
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
      <div
        className="mt-6 rounded-xl p-5 text-center relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(200,162,60,0.05), rgba(200,162,60,0.12))",
          border: "1px solid rgba(200,162,60,0.25)",
        }}
      >
        <p className="text-sm font-semibold" style={{ color: "#856404" }}>
          <IconWarning /> ทรัพย์สินยังไม่ถึงนิซาบ (เกณฑ์ขั้นต่ำ)
        </p>
        <p className="text-xs mt-1" style={{ color: "#856404" }}>
          นิซาบ = {formatNumber(nisabAmount)} บาท
        </p>
      </div>
    );
  }

  if (amount <= 0) return null;

  return (
    <div
      className="mt-6 rounded-xl p-7 text-center relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #042f18 0%, #064a2a 40%, #0d6b3f 100%)",
        border: "1px solid rgba(200,162,60,0.2)",
      }}
    >
      <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "30px 30px" }} />
      <div className="relative z-10">
        <p className="text-white/60 text-sm mb-2">
          {label || "ยอดซากาตที่ต้องจ่าย"}
        </p>
        <div className="flex items-center justify-center gap-1 mb-1">
          <IconStar className="w-3 h-3 text-amber-400/50" />
          <div className="h-px w-8" style={{ background: "linear-gradient(90deg, transparent, rgba(200,162,60,0.4))" }} />
          <IconStar className="w-3 h-3 text-amber-400/50" />
        </div>
        <p
          className="text-4xl font-bold mb-1"
          style={{
            background: "linear-gradient(135deg, #e8c95a, #f0d860, #c8a23c)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          ฿{formatNumber(amount)}
        </p>
        <div className="flex items-center justify-center gap-1 mt-2 mb-4">
          <IconStar className="w-3 h-3 text-amber-400/50" />
          <div className="h-px w-8" style={{ background: "linear-gradient(90deg, transparent, rgba(200,162,60,0.4))" }} />
          <IconStar className="w-3 h-3 text-amber-400/50" />
        </div>
        <a
          href="#payment"
          className="inline-block px-7 py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
          style={{
            background: "linear-gradient(135deg, #c8a23c, #e8c95a)",
            color: "#042f18",
            boxShadow: "0 4px 15px rgba(200,162,60,0.3)",
          }}
        >
          ชำระซากาต →
        </a>
      </div>
    </div>
  );
}

// ===================== Tab: Zakat Mal =====================
function ZakatMalTab({ goldPrice }: { goldPrice: number | null }) {
  const [savings, setSavings] = useState("");
  const [investments, setInvestments] = useState("");
  const [debts, setDebts] = useState("");

  const totalWealth =
    parseInput(savings) + parseInput(investments) - parseInput(debts);
  const nisab = goldPrice ? goldPrice * NISAB_GOLD_GRAMS : 0;
  const meetsNisab = nisab > 0 && totalWealth >= nisab;
  const zakatAmount = meetsNisab ? totalWealth * ZAKAT_RATE : 0;

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
        ซากาตมาล คือซากาตจากทรัพย์สินที่ครอบครองครบ 1 ปีฮิจเราะห์
        และมีมูลค่าไม่ต่ำกว่า <strong style={{ color: "var(--primary)" }}>นิซาบ</strong> (เทียบเท่าทองคำ 85 กรัม)
        อัตรา <strong style={{ color: "var(--primary)" }}>2.5%</strong>
      </p>

      {goldPrice && (
        <InfoBox variant="gold">
          <IconChart /> ราคาทอง: ฿{formatNumber(goldPrice)}/กรัม | นิซาบ ={" "}
          <strong>฿{formatNumber(nisab)}</strong>
        </InfoBox>
      )}

      <StyledInput label="เงินออม / เงินฝากธนาคาร (บาท)" value={savings} onChange={setSavings} placeholder="เช่น 100,000" />
      <StyledInput label="การลงทุน / สินทรัพย์อื่น (บาท)" value={investments} onChange={setInvestments} placeholder="เช่น 50,000" />
      <StyledInput label="หนี้สิน / ภาระผูกพัน (บาท)" value={debts} onChange={setDebts} placeholder="เช่น 10,000" />

      {totalWealth > 0 && (
        <InfoBox>
          <span>ทรัพย์สินสุทธิ: <strong>฿{formatNumber(totalWealth)}</strong></span>
        </InfoBox>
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
    <div className="space-y-5">
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
        ซากาตฟิตเราะห์ เป็นซากาตที่จ่ายในเดือนรอมฎอน
        โดยหัวหน้าครัวเรือนจ่ายให้ทุกคนในปกครอง อัตราปกติ{" "}
        <strong style={{ color: "var(--primary)" }}>{DEFAULT_FITRAH_RATE} บาท/คน</strong> (สามารถแก้ไขได้)
      </p>

      <StyledInput label="จำนวนคนในครัวเรือน" value={persons} onChange={setPersons} type="number" inputMode="numeric" min="1" />
      <StyledInput label="อัตราซากาตฟิตเราะห์ (บาท/คน)" value={rate} onChange={setRate} />

      {personCount > 0 && (
        <InfoBox>
          <span>{personCount} คน × ฿{formatNumber(rateNum)} = <strong>฿{formatNumber(total)}</strong></span>
        </InfoBox>
      )}

      <ResultCard amount={total} meetsNisab={true} label="ยอดซากาตฟิตเราะห์ทั้งหมด" />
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
    <div className="space-y-5">
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
        ซากาตทองคำ จ่ายเมื่อครอบครองทองคำตั้งแต่{" "}
        <strong style={{ color: "var(--primary)" }}>{NISAB_GOLD_GRAMS} กรัม</strong> ขึ้นไป ครบ 1 ปีฮิจเราะห์
        อัตรา <strong style={{ color: "var(--primary)" }}>2.5%</strong>
      </p>

      <InfoBox variant="gold">
        <IconGoldCoin />
        {loading ? (
          <span>กำลังดึงราคาทองคำ...</span>
        ) : goldPrice ? (
          <span>ราคาทองคำวันนี้: <strong>฿{formatNumber(goldPrice)}/กรัม</strong></span>
        ) : (
          <span style={{ color: "#b71c1c" }}>ไม่สามารถดึงราคาทองคำได้ กรุณาลองใหม่อีกครั้ง</span>
        )}
      </InfoBox>

      <StyledInput label="น้ำหนักทองคำที่ครอบครอง (กรัม)" value={weight} onChange={setWeight} placeholder="เช่น 100" />

      {weightNum > 0 && (
        <InfoBox>
          <span>
            ทองคำ: <strong>{formatNumber(weightNum)} กรัม</strong>{" "}
            {meetsNisab ? "— ถึงนิซาบ" : `— ยังไม่ถึงนิซาบ (${NISAB_GOLD_GRAMS} กรัม)`}
            {meetsNisab && (
              <> | ซากาต 2.5% = <strong>{formatNumber(zakatGrams)} กรัม</strong>
              {goldPrice && ` ≈ ฿${formatNumber(zakatBaht)}`}</>
            )}
          </span>
        </InfoBox>
      )}

      <ResultCard
        amount={zakatBaht}
        meetsNisab={meetsNisab}
        nisabAmount={goldPrice ? goldPrice * NISAB_GOLD_GRAMS : undefined}
        label={`ซากาตทองคำ (${formatNumber(zakatGrams)} กรัม)`}
      />
    </div>
  );
}

// ===================== Tab: Zakat Trade =====================
function ZakatTradeTab({ goldPrice }: { goldPrice: number | null }) {
  const [merchandise, setMerchandise] = useState("");
  const [cash, setCash] = useState("");
  const [receivables, setReceivables] = useState("");
  const [debts, setDebts] = useState("");

  const totalAssets =
    parseInput(merchandise) + parseInput(cash) + parseInput(receivables) - parseInput(debts);
  const nisab = goldPrice ? goldPrice * NISAB_GOLD_GRAMS : 0;
  const meetsNisab = nisab > 0 && totalAssets >= nisab;
  const zakatAmount = meetsNisab ? totalAssets * ZAKAT_RATE : 0;

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
        ซากาตการค้า จ่ายจากทรัพย์สินที่ใช้ในการค้าขาย
        เมื่อครบรอบ 1 ปีฮิจเราะห์ และมูลค่าสุทธิถึงนิซาบ อัตรา{" "}
        <strong style={{ color: "var(--primary)" }}>2.5%</strong>
      </p>

      {goldPrice && (
        <InfoBox variant="gold">
          <IconChart /> นิซาบ = <strong>฿{formatNumber(nisab)}</strong> (ทองคำ 85 กรัม × ฿{formatNumber(goldPrice)})
        </InfoBox>
      )}

      <StyledInput label="มูลค่าสินค้า / สต๊อกสินค้า (บาท)" value={merchandise} onChange={setMerchandise} placeholder="เช่น 200,000" />
      <StyledInput label="เงินสดจากธุรกิจ (บาท)" value={cash} onChange={setCash} placeholder="เช่น 50,000" />
      <StyledInput label="ลูกหนี้การค้า (บาท)" value={receivables} onChange={setReceivables} placeholder="เช่น 30,000" />
      <StyledInput label="หนี้สินธุรกิจ (บาท)" value={debts} onChange={setDebts} placeholder="เช่น 20,000" />

      {(parseInput(merchandise) > 0 || parseInput(cash) > 0) && (
        <InfoBox>
          <span>ทรัพย์สินการค้าสุทธิ: <strong>฿{formatNumber(totalAssets)}</strong></span>
        </InfoBox>
      )}

      <ResultCard amount={zakatAmount} meetsNisab={meetsNisab} nisabAmount={nisab > 0 ? nisab : undefined} />
    </div>
  );
}

// ===================== Ornamental Divider =====================
function MiniDivider() {
  return (
    <div className="flex items-center justify-center gap-2 my-1">
      <div className="h-px w-8" style={{ background: "linear-gradient(90deg, transparent, rgba(200,162,60,0.4))" }} />
      <svg width="12" height="12" viewBox="0 0 20 20" fill="rgba(200,162,60,0.4)">
        <path d="M10 0l2.5 7.5H20l-6 4.5 2.5 8L10 14l-6.5 6 2.5-8-6-4.5h7.5z" />
      </svg>
      <div className="h-px w-8" style={{ background: "linear-gradient(90deg, rgba(200,162,60,0.4), transparent)" }} />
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
    <section id="calculator" className="py-24 px-4 relative overflow-hidden" style={{ background: "var(--surface-warm)" }}>
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "50px 50px" }} />

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <span
            className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide mb-4 px-5 py-2 rounded-full"
            style={{
              background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
              color: "#e8c95a",
              border: "1px solid rgba(200,162,60,0.3)",
            }}
          >
            <IconCalculator />
            เครื่องคำนวณ
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--primary-dark)" }}>
            คำนวณซากาตของคุณ
          </h2>
          <p className="text-lg mb-1" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
            احسب زكاتك
          </p>
          <MiniDivider />
          <p className="text-sm max-w-lg mx-auto mt-3" style={{ color: "var(--text-muted)" }}>
            เลือกประเภทซากาตแล้วกรอกข้อมูล ระบบจะคำนวณยอดซากาตให้อัตโนมัติ
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden relative"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border-light)",
            boxShadow: "0 8px 40px rgba(6,74,42,0.08), 0 2px 10px rgba(0,0,0,0.04)",
          }}
        >
          {/* Gold top border */}
          <div className="h-1" style={{ background: "linear-gradient(90deg, transparent, #c8a23c, #e8c95a, #c8a23c, transparent)" }} />

          {/* Tabs */}
          <div
            className="flex overflow-x-auto"
            style={{
              background: "linear-gradient(180deg, #042f18, #064a2a)",
              borderBottom: "2px solid rgba(200,162,60,0.15)",
            }}
          >
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="flex-1 min-w-28 px-3 py-4 text-sm font-medium transition-all whitespace-nowrap relative"
                style={{
                  background:
                    activeTab === tab.key
                      ? "var(--surface)"
                      : "transparent",
                  color:
                    activeTab === tab.key
                      ? "var(--primary-dark)"
                      : "rgba(255,255,255,0.6)",
                }}
              >
                {activeTab === tab.key && (
                  <div
                    className="absolute bottom-0 left-1/4 right-1/4 h-0.5"
                    style={{ background: "linear-gradient(90deg, transparent, var(--accent), transparent)" }}
                  />
                )}
                <span className="block mb-1">{tab.icon}</span>
                <span className="block text-xs">{tab.label}</span>
                {activeTab === tab.key && (
                  <span className="block text-[9px] mt-0.5" style={{ color: "var(--accent)", fontFamily: "serif" }}>
                    {tab.ar}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6 md:p-8">
            {activeTab === "mal" && <ZakatMalTab goldPrice={goldPrice} />}
            {activeTab === "fitrah" && <ZakatFitrahTab />}
            {activeTab === "gold" && <ZakatGoldTab goldPrice={goldPrice} loading={goldLoading} />}
            {activeTab === "trade" && <ZakatTradeTab goldPrice={goldPrice} />}
          </div>
        </div>

        {/* Refresh gold price */}
        <div className="mt-5 text-center">
          <button
            onClick={fetchGoldPrice}
            disabled={goldLoading}
            className="text-xs px-5 py-2.5 rounded-full transition-all hover:shadow-md"
            style={{
              background: "var(--surface)",
              color: "var(--primary)",
              border: "1px solid var(--border-light)",
              opacity: goldLoading ? 0.5 : 1,
            }}
          >
            {goldLoading ? "กำลังโหลด..." : <><IconRefresh /> รีเฟรชราคาทองคำ</>}
          </button>
        </div>
      </div>
    </section>
  );
}
