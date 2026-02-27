import ZakatCalculator from "./components/ZakatCalculator";
import BankAccounts from "./components/BankAccounts";

/* ============================================================
   SVG ISLAMIC DECORATIVE ELEMENTS
   ============================================================ */

// Islamic 8-pointed star pattern (inline SVG data URI)
const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l5 15h15l-12 9 5 16-13-10-13 10 5-16L0 15h15z' fill='%23ffffff' fill-opacity='0.06'/%3E%3C/svg%3E")`;

// Ornamental divider component
function OrnamentalDivider({ light = false }: { light?: boolean }) {
  const color = light ? "rgba(255,255,255,0.3)" : "var(--accent)";
  return (
    <div className="flex items-center justify-center gap-4 my-2">
      <div className="h-px w-16 md:w-24" style={{ background: `linear-gradient(90deg, transparent, ${color})` }} />
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 0l2.5 7.5H20l-6 4.5 2.5 8L10 14l-6.5 6 2.5-8-6-4.5h7.5z" fill={color} />
      </svg>
      <div className="h-px w-16 md:w-24" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </div>
  );
}

// Islamic arch frame for section headers
function ArchHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 400 50" className="w-full max-w-md mx-auto mb-6" fill="none" preserveAspectRatio="xMidYMid meet">
        <path d="M0,50 L0,30 Q0,0 40,0 L160,0 Q200,-5 200,0 L200,0 Q200,-5 200,0 L240,0 Q280,0 280,0 L360,0 Q400,0 400,30 L400,50" stroke="var(--accent)" strokeWidth="1.5" fill="none" />
        <path d="M170,0 Q200,-15 230,0" stroke="var(--accent)" strokeWidth="1.5" fill="none" />
      </svg>
      {children}
    </div>
  );
}

/* ============================================================
   SVG ICON COMPONENTS
   ============================================================ */

function IconMosque({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="currentColor" stroke="none">
      <path d="M32 4c-1 0-2 .5-2.5 1.5L27 10h-2a12 12 0 00-12 12v4H8a4 4 0 00-4 4v26h8V40a2 2 0 012-2h4v18h8V38h12v18h8V38h4a2 2 0 012 2v16h8V30a4 4 0 00-4-4h-5v-4a12 12 0 00-12-12h-2l-2.5-4.5C34 4.5 33 4 32 4zm0 6l1.5 3h-3L32 10zm0 7a8 8 0 018 8v1H24v-1a8 8 0 018-8z" />
      <circle cx="32" cy="22" r="2" />
    </svg>
  );
}

function IconWallet({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5z" />
      <path d="M16 12a1 1 0 100 2 1 1 0 000-2z" fill="currentColor" />
      <path d="M3 7l9-4 9 4" />
    </svg>
  );
}

function IconMoon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a9 9 0 108.5 12A7 7 0 0112 3z" />
      <path d="M16.5 6l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.5.8.3-1.7-1.3-1.2 1.8-.2z" />
    </svg>
  );
}

function IconGold({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 16l2-8h4l2 8" />
      <path d="M11 16l2-8h4l2 8" />
      <path d="M3 16h18" />
      <ellipse cx="12" cy="16" rx="9" ry="2" />
    </svg>
  );
}

function IconStore({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M3 9h18v1a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0V9z" />
      <path d="M5 13v7h14v-7" />
      <path d="M9 20v-5h6v5" />
    </svg>
  );
}

function IconHeart({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}

function IconBook({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3z" />
      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" />
    </svg>
  );
}

function IconUsers({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

function IconStar({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
    </svg>
  );
}

function IconCrescent({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.8 0 3.5-.5 5-1.3a8 8 0 010-13.4A9.7 9.7 0 0012 2z" />
      <path d="M18 7l.6 1.2 1.4.2-1 1 .2 1.4-1.2-.6-1.2.6.2-1.4-1-1 1.4-.2z" />
    </svg>
  );
}

function IconArrowDown({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  );
}

/* ============================================================
   DATA
   ============================================================ */

const zakatTypes = [
  {
    icon: <IconWallet className="w-8 h-8" />,
    title: "ซากาตมาล",
    subtitle: "ทรัพย์สิน / เงินออม",
    desc: "ซากาตจากทรัพย์สิน เงินออม และเงินลงทุน ที่ครอบครองครบ 1 ปีฮิจเราะห์ และมีมูลค่าไม่ต่ำกว่านิซาบ (เทียบเท่าทองคำ 85 กรัม)",
    rate: "2.5%",
    color: "#0d6b3f",
    bgGrad: "linear-gradient(135deg, #0d6b3f08, #0d6b3f15)",
  },
  {
    icon: <IconMoon className="w-8 h-8" />,
    title: "ซากาตฟิตเราะห์",
    subtitle: "ซากาตรายหัว",
    desc: "ซากาตที่มุสลิมทุกคนต้องจ่ายก่อนวันอีดิ้ลฟิตรี โดยหัวหน้าครัวเรือนจ่ายให้ทุกคนในปกครอง",
    rate: "ตามอัตราที่กำหนด",
    color: "#5c3d8f",
    bgGrad: "linear-gradient(135deg, #5c3d8f08, #5c3d8f15)",
  },
  {
    icon: <IconGold className="w-8 h-8" />,
    title: "ซากาตทองคำ",
    subtitle: "ทองคำ / เครื่องประดับ",
    desc: "ซากาตจากทองคำที่ครอบครองตั้งแต่ 85 กรัมขึ้นไป ครบ 1 ปีฮิจเราะห์",
    rate: "2.5%",
    color: "#9e7c1a",
    bgGrad: "linear-gradient(135deg, #9e7c1a08, #9e7c1a15)",
  },
  {
    icon: <IconStore className="w-8 h-8" />,
    title: "ซากาตการค้า",
    subtitle: "สินค้า / ธุรกิจ",
    desc: "ซากาตจากทรัพย์สินที่ใช้ในธุรกิจการค้า รวมสินค้า เงินสดและลูกหนี้ หักหนี้สิน เมื่อครบรอบปีและถึงนิซาบ",
    rate: "2.5%",
    color: "#1a5799",
    bgGrad: "linear-gradient(135deg, #1a579908, #1a579915)",
  },
];

const recipients = [
  { ar: "الفقراء", th: "ฟุเกาะรออ์", detail: "ผู้ยากจน" },
  { ar: "المساكين", th: "มิสกีน", detail: "ผู้ขัดสน" },
  { ar: "العاملين", th: "อามิล", detail: "ผู้เก็บรวบรวมซากาต" },
  { ar: "المؤلفة قلوبهم", th: "มุอัลลัฟ", detail: "ผู้เข้ารับอิสลามใหม่" },
  { ar: "الرقاب", th: "ริกอบ", detail: "ผู้ที่ต้องเป็นอิสระ" },
  { ar: "الغارمين", th: "ฆอริมีน", detail: "ผู้มีหนี้สิน" },
  { ar: "في سبيل الله", th: "ฟีสะบีลิลลาห์", detail: "ในทางของอัลลอฮ์" },
  { ar: "ابن السبيل", th: "อิบนุสสะบีล", detail: "ผู้เดินทาง" },
];

/* ============================================================
   PAGE
   ============================================================ */

export default function Home() {
  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {/* ========== Navbar ========== */}
      <nav
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: "linear-gradient(90deg, #042f18, #064a2a, #042f18)",
          boxShadow: "0 2px 20px rgba(0,0,0,0.15)",
          borderBottom: "2px solid rgba(200,162,60,0.3)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #c8a23c, #e8c95a)",
                color: "#042f18",
                boxShadow: "0 2px 8px rgba(200,162,60,0.4)",
              }}
            >
              <IconCrescent className="w-5 h-5" />
            </div>
            <div>
              <span className="text-white font-bold text-sm md:text-base block leading-tight">
                สภาเครือข่ายสิทธิมนุษยชน
              </span>
              <span className="text-[10px] tracking-wider" style={{ color: "rgba(200,162,60,0.7)" }}>
                ZAKAT CALCULATION
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1 text-sm">
            {[
              { href: "#calculator", label: "คำนวณ" },
              { href: "#about", label: "ซากาตคืออะไร" },
              { href: "#types", label: "ประเภท" },
              { href: "#recipients", label: "ผู้มีสิทธิ์รับ" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#payment"
              className="ml-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #c8a23c, #e8c95a)",
                color: "#042f18",
                boxShadow: "0 2px 8px rgba(200,162,60,0.3)",
              }}
            >
              ชำระซากาต
            </a>
          </div>
          <a
            href="#payment"
            className="md:hidden px-4 py-2 rounded-lg text-xs font-bold"
            style={{ background: "linear-gradient(135deg, #c8a23c, #e8c95a)", color: "#042f18" }}
          >
            ชำระซากาต
          </a>
        </div>
      </nav>

      {/* ========== Hero ========== */}
      <header
        className="relative pt-28 pb-28 md:pt-40 md:pb-40 px-4 text-center overflow-hidden"
        style={{
          background: "linear-gradient(170deg, #021a0d 0%, #042f18 25%, #064a2a 50%, #0d6b3f 80%, #14925a 100%)",
        }}
      >
        {/* Islamic star pattern overlay */}
        <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "40px 40px" }} />

        {/* Radial glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(200,162,60,0.08) 0%, transparent 70%)" }}
        />

        {/* Mosque silhouette at bottom */}
        <div className="absolute bottom-0 left-0 right-0 opacity-[0.06]">
          <svg viewBox="0 0 1200 200" className="w-full" fill="white">
            <path d="M0,200 V160 H80 V120 H100 V100 Q110,60 120,100 V120 H140 V160 H200 V140 Q210,100 220,80 Q230,50 240,80 Q250,100 260,140 V160 H400 V130 H420 V110 Q430,70 440,110 V130 H460 V160 H600 V120 Q620,40 640,20 Q660,0 680,20 Q700,40 720,120 V160 H860 V130 H880 V110 Q890,70 900,110 V130 H920 V160 H1000 V140 Q1010,100 1020,80 Q1030,50 1040,80 Q1050,100 1060,140 V160 H1120 V120 H1140 V100 Q1150,60 1160,100 V120 H1180 V160 H1200 V200 Z" />
          </svg>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Bismillah */}
          <p
            className="text-2xl md:text-3xl mb-6 animate-shimmer"
            style={{ fontFamily: "serif", color: "rgba(200,162,60,0.6)" }}
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          <div
            className="inline-flex items-center justify-center w-24 h-24 mb-8 rounded-2xl animate-float"
            style={{
              background: "linear-gradient(135deg, rgba(200,162,60,0.2), rgba(200,162,60,0.05))",
              border: "1px solid rgba(200,162,60,0.3)",
              backdropFilter: "blur(10px)",
            }}
          >
            <IconMosque className="w-14 h-14 text-amber-300/80" />
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight">
            <span className="gold-text">ซากาต</span>
          </h1>
          <p className="text-xl md:text-2xl font-light text-white/60 mb-3" style={{ fontFamily: "serif" }}>
            الزكاة
          </p>

          <OrnamentalDivider light />

          <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-4 mt-4 leading-relaxed">
            การชำระทรัพย์สินให้บริสุทธิ์ — เสาหลักที่ 3 ของอิสลาม
          </p>
          <p className="text-sm text-white/40 max-w-lg mx-auto mb-10">
            เครื่องมือคำนวณซากาตออนไลน์ จากสภาเครือข่ายสิทธิมนุษยชน
            คำนวณง่าย ถูกต้อง ตามหลักศาสนบัญญัติ
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="#calculator"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-bold transition-all hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #c8a23c, #e8c95a)",
                color: "#042f18",
                boxShadow: "0 4px 20px rgba(200,162,60,0.4)",
              }}
            >
              <IconWallet className="w-5 h-5" />
              คำนวณซากาต
            </a>
            <a
              href="#about"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-medium transition-all text-white/80 hover:text-white hover:bg-white/10"
              style={{ border: "1px solid rgba(200,162,60,0.3)" }}
            >
              <IconBook className="w-5 h-5" />
              เรียนรู้เพิ่มเติม
            </a>
          </div>

          <div className="mt-20 animate-bounce">
            <IconArrowDown className="w-6 h-6 text-white/30 mx-auto" />
          </div>
        </div>

        {/* Bottom arch */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full">
            <path d="M0,60 L0,30 Q360,0 720,15 Q1080,30 1440,0 L1440,60 Z" fill="var(--background)" />
          </svg>
        </div>
      </header>

      {/* ========== Zakat Calculator ========== */}
      <ZakatCalculator />

      {/* ========== About Zakat ========== */}
      <section id="about" className="py-24 px-4" style={{ background: "var(--surface-warm)" }}>
        <div className="max-w-5xl mx-auto">
          <ArchHeader>
            <div className="text-center mb-14">
              <span
                className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide mb-4 px-5 py-2 rounded-full"
                style={{
                  background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
                  color: "#e8c95a",
                  border: "1px solid rgba(200,162,60,0.3)",
                }}
              >
                <IconBook className="w-4 h-4" />
                เรียนรู้
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--primary-dark)" }}>
                ซากาตคืออะไร?
              </h2>
              <p className="text-lg" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
                مَا هِيَ الزَّكَاةُ؟
              </p>
              <OrnamentalDivider />
              <p className="text-base max-w-2xl mx-auto leading-relaxed mt-4" style={{ color: "var(--text-muted)" }}>
                ซากาต (زكاة) เป็นหนึ่งในเสาหลักทั้ง 5 ของอิสลาม แปลว่า &ldquo;การเจริญเติบโต&rdquo; และ &ldquo;การทำให้บริสุทธิ์&rdquo;
                หมายถึงการบริจาคส่วนหนึ่งของทรัพย์สินตามอัตราที่กำหนดให้แก่ผู้ที่มีสิทธิ์ได้รับ
                เป็นการชำระทรัพย์สินให้บริสุทธิ์ และช่วยเหลือผู้ยากไร้ในสังคม
              </p>
            </div>
          </ArchHeader>

          {/* Quran verse card with Islamic frame */}
          <div className="max-w-2xl mx-auto mb-16 relative">
            <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 rounded-tl-lg" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 rounded-tr-lg" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 rounded-bl-lg" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 rounded-br-lg" style={{ borderColor: "var(--accent)" }} />

            <div
              className="rounded-2xl p-8 md:p-10 text-center relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #042f18 0%, #064a2a 50%, #042f18 100%)",
                border: "1px solid rgba(200,162,60,0.2)",
              }}
            >
              <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "30px 30px" }} />
              <div className="relative z-10">
                <div className="flex items-center justify-center gap-2 mb-5">
                  <div className="h-px w-12" style={{ background: "linear-gradient(90deg, transparent, rgba(200,162,60,0.5))" }} />
                  <svg className="w-5 h-5" style={{ color: "rgba(200,162,60,0.5)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3z" />
                    <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" />
                  </svg>
                  <div className="h-px w-12" style={{ background: "linear-gradient(90deg, rgba(200,162,60,0.5), transparent)" }} />
                </div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-6">
                  อัลกุรอาน — ซูเราะห์ อัต-เตาบะห์ 9:103
                </p>
                <p className="text-white text-lg md:text-xl leading-relaxed font-medium">
                  &ldquo;จงเอาส่วนหนึ่งจากทรัพย์สมบัติของพวกเขาเป็นทานบริจาค
                  เพื่อทำความสะอาดพวกเขา
                  และทำให้พวกเขาบริสุทธิ์ด้วยทานนั้น&rdquo;
                </p>
                <div className="mt-6">
                  <OrnamentalDivider light />
                </div>
              </div>
            </div>
          </div>

          {/* Key facts */}
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: <IconStar className="w-7 h-7" />, label: "เสาหลักที่ 3", detail: "ในเสาหลัก 5 ประการของอิสลาม", ar: "الركن الثالث" },
              { icon: <IconWallet className="w-7 h-7" />, label: "อัตรา 2.5%", detail: "ของทรัพย์สินสุทธิที่ถึงนิซาบ", ar: "٢٫٥٪" },
              { icon: <IconUsers className="w-7 h-7" />, label: "ผู้รับ 8 ประเภท", detail: "ตามที่อัลกุรอานกำหนดไว้", ar: "ثمانية أصناف" },
            ].map((fact, i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl p-5 transition-all hover:shadow-lg group"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-light)",
                  borderTop: "3px solid var(--accent)",
                }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                  style={{
                    background: "linear-gradient(135deg, rgba(200,162,60,0.1), rgba(200,162,60,0.05))",
                    color: "var(--accent-dark)",
                    border: "1px solid rgba(200,162,60,0.2)",
                  }}
                >
                  {fact.icon}
                </div>
                <div>
                  <p className="text-xs mb-0.5" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>{fact.ar}</p>
                  <p className="font-bold text-base" style={{ color: "var(--primary-dark)" }}>{fact.label}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{fact.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== 4 Zakat Types ========== */}
      <section id="types" className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "60px 60px" }} />
        <div className="max-w-5xl mx-auto relative z-10">
          <ArchHeader>
            <div className="text-center mb-14">
              <span
                className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide mb-4 px-5 py-2 rounded-full"
                style={{
                  background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
                  color: "#e8c95a",
                  border: "1px solid rgba(200,162,60,0.3)",
                }}
              >
                <IconWallet className="w-4 h-4" />
                ประเภทซากาต
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--primary-dark)" }}>
                ซากาต 4 ประเภท
              </h2>
              <p className="text-lg" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
                أنواع الزكاة
              </p>
              <OrnamentalDivider />
            </div>
          </ArchHeader>

          <div className="grid gap-6 md:grid-cols-2">
            {zakatTypes.map((z, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden transition-all hover:shadow-xl group relative"
                style={{ background: z.bgGrad, border: "1px solid var(--border-light)" }}
              >
                <div className="h-2" style={{ background: `linear-gradient(90deg, transparent, ${z.color}, transparent)` }} />
                <div className="p-7">
                  <div className="flex items-start gap-5">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110 group-hover:shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${z.color}15, ${z.color}25)`,
                        color: z.color,
                        border: `1px solid ${z.color}30`,
                      }}
                    >
                      {z.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="font-bold text-lg" style={{ color: "var(--primary-dark)" }}>
                          {z.title}
                        </h3>
                        <span
                          className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                          style={{
                            background: `linear-gradient(135deg, ${z.color}15, ${z.color}25)`,
                            color: z.color,
                            border: `1px solid ${z.color}30`,
                          }}
                        >
                          {z.rate}
                        </span>
                      </div>
                      <p className="text-xs font-semibold mb-2.5" style={{ color: z.color }}>
                        {z.subtitle}
                      </p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                        {z.desc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== Eligible Recipients ========== */}
      <section id="recipients" className="py-24 px-4" style={{ background: "var(--surface-warm)" }}>
        <div className="max-w-4xl mx-auto">
          <ArchHeader>
            <div className="text-center mb-14">
              <span
                className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide mb-4 px-5 py-2 rounded-full"
                style={{
                  background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
                  color: "#e8c95a",
                  border: "1px solid rgba(200,162,60,0.3)",
                }}
              >
                <IconUsers className="w-4 h-4" />
                ผู้มีสิทธิ์รับซากาต
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--primary-dark)" }}>
                ผู้รับซากาต 8 ประเภท
              </h2>
              <p className="text-lg" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
                الأصناف الثمانية
              </p>
              <OrnamentalDivider />
              <p className="text-sm max-w-lg mx-auto mt-4" style={{ color: "var(--text-muted)" }}>
                ตามที่อัลลอฮ์ทรงกำหนดไว้ในอัลกุรอาน ซูเราะห์ อัต-เตาบะห์ อายะห์ที่ 60
              </p>
            </div>
          </ArchHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            {recipients.map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl p-5 transition-all hover:shadow-lg group"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-light)",
                  borderLeft: "4px solid var(--accent)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm transition-transform group-hover:scale-110"
                  style={{
                    background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
                    color: "#e8c95a",
                    boxShadow: "0 2px 8px rgba(6,74,42,0.2)",
                  }}
                >
                  {i + 1}
                </div>
                <div>
                  <p className="text-[11px] font-medium mb-0.5" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
                    {r.ar}
                  </p>
                  <p className="font-bold text-sm" style={{ color: "var(--primary-dark)" }}>
                    {r.th}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {r.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Quran reference */}
          <div className="mt-10 relative">
            <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 rounded-tl-md" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-2 border-r-2 rounded-tr-md" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-2 border-l-2 rounded-bl-md" style={{ borderColor: "var(--accent)" }} />
            <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 rounded-br-md" style={{ borderColor: "var(--accent)" }} />
            <div
              className="rounded-xl p-6 flex gap-4 items-start"
              style={{
                background: "linear-gradient(135deg, rgba(200,162,60,0.05), rgba(200,162,60,0.1))",
                border: "1px solid rgba(200,162,60,0.2)",
              }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "rgba(200,162,60,0.15)", color: "var(--accent-dark)" }}
              >
                <IconBook className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: "var(--accent-dark)" }}>
                  หลักฐานจากอัลกุรอาน
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  &ldquo;แท้จริงทานซากาตนั้นสำหรับผู้ยากจน ผู้ขัดสน
                  เจ้าหน้าที่ผู้ปฏิบัติงานเก็บซากาต ผู้ที่หัวใจของเขาถูกทำให้สนิทสนม
                  ในการไถ่ทาส ผู้มีหนี้สิน ในทางของอัลลอฮ์ และผู้เดินทาง
                  เป็นบัญญัติแห่งอัลลอฮ์ และอัลลอฮ์ทรงรอบรู้ ทรงปรีชาญาณ&rdquo;
                  — อัต-เตาบะห์ 9:60
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== Bank Accounts ========== */}
      <BankAccounts />

      {/* ========== Footer ========== */}
      <footer
        className="relative py-16 px-4 text-center overflow-hidden"
        style={{ background: "linear-gradient(170deg, #042f18, #021a0d)" }}
      >
        <div className="absolute inset-0" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "30px 30px" }} />
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(200,162,60,0.2), rgba(200,162,60,0.1))",
                border: "1px solid rgba(200,162,60,0.3)",
                color: "#e8c95a",
              }}
            >
              <IconCrescent className="w-5 h-5" />
            </div>
            <span className="text-white font-bold text-sm">
              สภาเครือข่ายสิทธิมนุษยชน
            </span>
          </div>
          <OrnamentalDivider light />
          <p className="text-xs mt-4 mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>
            ข้อมูลที่ให้ไว้ในเว็บไซต์นี้เป็นเพียงแนวทางเบื้องต้น
            กรุณาปรึกษาผู้รู้ทางศาสนาเพื่อรายละเอียดเพิ่มเติม
          </p>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            © {new Date().getFullYear()} สภาเครือข่ายสิทธิมนุษยชน — สงวนลิขสิทธิ์
          </p>
        </div>
      </footer>
    </div>
  );
}
