import Image from "next/image";
import ZakatCalculator from "./components/ZakatCalculator";
import BankAccounts from "./components/BankAccounts";

/* ============================================================
   ICONS (consistent w-4 h-4 default)
   ============================================================ */

function IconWallet({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}

function IconMoon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M12 3a9 9 0 108.5 12A7 7 0 0112 3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGold({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M5 16l2-8h4l2 8M11 16l2-8h4l2 8M3 16h18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconStore({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M3 9l1.5-5h15L21 9M3 9h18v1a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0V9zM5 13v7h14v-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconHeart({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBook({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUsers({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconChevronDown({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ============================================================
   DATA
   ============================================================ */

const zakatTypes = [
  {
    icon: <IconWallet className="w-5 h-5" />,
    title: "ซะกาตมาล",
    subtitle: "ทรัพย์สิน / เงินออม",
    desc: "ซะกาตจากทรัพย์สิน เงินออม และเงินลงทุนที่ครอบครองครบ 1 ปีฮิจเราะห์",
    rate: "2.5%",
  },
  {
    icon: <IconMoon className="w-5 h-5" />,
    title: "ซะกาตฟิตเราะห์",
    subtitle: "ซะกาตรายหัว",
    desc: "ซะกาตที่มุสลิมทุกคนต้องจ่ายก่อนวันอีดิ้ลฟิตรี",
    rate: "ตามอัตรา",
  },
  {
    icon: <IconGold className="w-5 h-5" />,
    title: "ซะกาตทองคำ",
    subtitle: "ทองคำ / เครื่องประดับ",
    desc: "ซะกาตจากทองคำที่ครอบครองตั้งแต่ 85 กรัมขึ้นไป",
    rate: "2.5%",
  },
  {
    icon: <IconStore className="w-5 h-5" />,
    title: "ซะกาตการค้า",
    subtitle: "สินค้า / ธุรกิจ",
    desc: "ซะกาตจากทรัพย์สินที่ใช้ในธุรกิจการค้า",
    rate: "2.5%",
  },
];

const recipients = [
  { ar: "الفقراء", th: "ฟุเกาะรออ์", detail: "ผู้ยากจน" },
  { ar: "المساكين", th: "มิสกีน", detail: "ผู้ขัดสน" },
  { ar: "العاملين", th: "อามิล", detail: "ผู้เก็บรวบรวมซะกาต" },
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
    <div className="min-h-screen bg-white text-gray-800">
      {/* ========== Navbar ========== */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 h-24 flex items-center justify-between">
          <a href="#">
            <Image src="/logo-CHNS.jpg" alt="Logo" width={200} height={80} quality={100} className="h-16 w-auto" unoptimized />
          </a>
          <div className="hidden md:flex items-center gap-1">
            {[
              { href: "#calculator", label: "คำนวณ" },
              { href: "#about", label: "เรียนรู้" },
              { href: "#types", label: "ประเภท" },
              { href: "#recipients", label: "ผู้รับ" },
            ].map((link) => (
              <a key={link.href} href={link.href} className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-800 rounded-md hover:bg-gray-50 transition">
                {link.label}
              </a>
            ))}
            <a href="#payment" className="ml-2 px-4 py-1.5 text-sm font-medium bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition">
              ชำระซะกาต
            </a>
          </div>
          <a href="#payment" className="md:hidden px-3 py-1.5 text-sm font-medium bg-emerald-600 text-white rounded-md">
            ชำระซะกาต
          </a>
        </div>
      </nav>

      {/* ========== Hero ========== */}
      <header className="pt-28 pb-10 md:pt-36 md:pb-14 px-4 text-center bg-linear-to-b from-slate-50 to-white relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-emerald-100/30 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-teal-50/40 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-2xl mx-auto relative">
          {/* Bismillah */}
          <p className="text-xl md:text-2xl text-emerald-700/60 mb-10 tracking-wide font-amiri">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          
          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-3 tracking-tight">ซะกาต</h1>
          <p className="text-2xl md:text-3xl text-emerald-700/50 mb-6 font-amiri">الزكاة</p>
          
          {/* Decorative Line */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-px bg-emerald-600/30" />
            <div className="w-2 h-2 rounded-full bg-emerald-600/40" />
            <div className="w-12 h-px bg-emerald-600/30" />
          </div>
          
          {/* Description */}
          <p className="text-lg md:text-xl text-gray-700 mb-3 font-medium">
            การชำระทรัพย์สินให้บริสุทธิ์ — เสาหลักที่ 3 ของอิสลาม
          </p>
          <p className="text-sm md:text-base text-gray-500 mb-10 max-w-lg mx-auto">
            เครื่องมือคำนวณซะกาต โดยสภาเครือข่ายช่วยเหลือด้านมนุษยธรรม<br className="hidden md:block" />
            สำนักจุฬาราชมนตรี กองซะกาต
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#calculator" className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-base font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all duration-200">
              <IconWallet className="w-5 h-5" />
              คำนวณซะกาต
            </a>
            <a href="#about" className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-base font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-200">
              <IconBook className="w-5 h-5" />
              เรียนรู้เพิ่มเติม
            </a>
          </div>

          {/* Scroll indicator */}
          <div className="mt-8">
            <IconChevronDown className="w-6 h-6 text-gray-300 mx-auto animate-bounce" />
          </div>
        </div>
      </header>

      {/* ========== Zakat Calculator ========== */}
      <ZakatCalculator />

      {/* ========== About Zakat ========== */}
      <section id="about" className="py-16 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
              <IconBook />
              เรียนรู้
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">ซะกาตคืออะไร?</h2>
            <p className="text-sm text-emerald-700/40 mb-3 font-amiri">مَا هِيَ الزَّكَاةُ؟</p>
            <p className="text-sm text-gray-500 max-w-xl mx-auto">
              ซะกาต (زكاة) เป็นหนึ่งในเสาหลักทั้ง 5 ของอิสลาม หมายถึงการบริจาคส่วนหนึ่งของทรัพย์สินตามอัตราที่กำหนดให้แก่ผู้มีสิทธิ์รับ
            </p>
          </div>

          {/* Quran verse */}
          <div className="rounded-xl p-6 md:p-8 text-center bg-emerald-700 mb-8">
            <p className="text-emerald-200/50 text-xs uppercase tracking-wide mb-4">อัลกุรอาน — ซูเราะห์ อัต-เตาบะห์ 9:103</p>
            <p className="text-white/90 text-sm leading-relaxed">
              &ldquo;จงเอาส่วนหนึ่งจากทรัพย์สมบัติของพวกเขาเป็นทานบริจาค เพื่อทำความสะอาดพวกเขา และทำให้พวกเขาบริสุทธิ์ด้วยทานนั้น&rdquo;
            </p>
          </div>

          {/* Key facts */}
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { label: "เสาหลักที่ 3", detail: "ในเสาหลัก 5 ประการของอิสลาม", ar: "الركن الثالث" },
              { label: "อัตรา 2.5%", detail: "ของทรัพย์สินสุทธิที่ถึงนิศอบ", ar: "٢٫٥٪" },
              { label: "ผู้รับ 8 ประเภท", detail: "ตามที่อัลกุรอานกำหนดไว้", ar: "ثمانية أصناف" },
            ].map((fact, i) => (
              <div key={i} className="rounded-lg p-4 bg-white border border-gray-100">
                <p className="text-xs text-emerald-700/40 mb-0.5 font-amiri">{fact.ar}</p>
                <p className="font-semibold text-sm text-gray-900">{fact.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{fact.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== 4 Zakat Types ========== */}
      <section id="types" className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
              <IconWallet />
              ประเภท
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">ซะกาต 4 ประเภท</h2>
            <p className="text-sm text-emerald-700/40 font-amiri">أنواع الزكاة</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {zakatTypes.map((z, i) => (
              <div key={i} className="rounded-lg p-4 bg-white border border-gray-100 hover:shadow-sm transition">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-700">
                    {z.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold text-sm text-gray-900">{z.title}</h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">{z.rate}</span>
                    </div>
                    <p className="text-xs text-emerald-600 mb-1">{z.subtitle}</p>
                    <p className="text-xs text-gray-500 leading-relaxed">{z.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== Eligible Recipients ========== */}
      <section id="recipients" className="py-16 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
              <IconUsers />
              ผู้รับ
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">ผู้รับซะกาต 8 ประเภท</h2>
            <p className="text-sm text-emerald-700/40 mb-3 font-amiri">الأصناف الثمانية</p>
            <p className="text-sm text-gray-500">ตามที่อัลลอฮ์ทรงกำหนดไว้ในอัลกุรอาน อายะห์ที่ 60</p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {recipients.map((r, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg p-3 bg-white border border-gray-100">
                <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-emerald-600 text-white text-xs font-bold">
                  {i + 1}
                </div>
                <div>
                  <p className="text-xs text-emerald-700/40 font-amiri">{r.ar}</p>
                  <p className="font-medium text-sm text-gray-900">{r.th}</p>
                  <p className="text-xs text-gray-500">{r.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quran reference */}
          <div className="mt-6 rounded-lg p-4 bg-white border border-gray-100 flex gap-3 items-start">
            <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-700">
              <IconBook />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1">หลักฐานจากอัลกุรอาน</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                &ldquo;แท้จริงทานซะกาตนั้นสำหรับผู้ยากจน ผู้ขัดสน เจ้าหน้าที่ผู้ปฏิบัติงานเก็บซะกาต ผู้ที่หัวใจของเขาถูกทำให้สนิทสนม ในการไถ่ทาส ผู้มีหนี้สิน ในทางของอัลลอฮ์ และผู้เดินทาง&rdquo; — อัต-เตาบะห์ 9:60
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== Bank Accounts ========== */}
      <BankAccounts />

      {/* ========== Footer ========== */}
      <footer className="py-12 px-4 text-center bg-gray-900">
        <div className="max-w-3xl mx-auto">
          <p className="text-lg font-semibold text-white mb-2">กองซะกาต</p>
          <p className="text-sm text-gray-400 mb-4">สภาเครือข่ายช่วยเหลือด้านมนุษยธรรม สำนักจุฬาราชมนตรี</p>
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-8 h-px bg-gray-700" />
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <div className="w-8 h-px bg-gray-700" />
          </div>
          <p className="text-xs text-gray-500 mb-2">ข้อมูลที่ให้ไว้เป็นเพียงแนวทางเบื้องต้น กรุณาปรึกษาผู้รู้ทางศาสนา</p>
          <p className="text-xs text-gray-400 mb-2">จัดทำโดย นักศึกษาฝึกงาน สุกรี โต๊ะอาลิม และกองซะกาต</p>
          <p className="text-xs text-gray-600">© {new Date().getFullYear()} สภาเครือข่ายช่วยเหลือด้านมนุษยธรรม สำนักจุฬาราชมนตรี</p>
        </div>
      </footer>
    </div>
  );
}
