"use client";

import { useState } from "react";

// ===================== Constants =====================
const ISLAMIC_PATTERN = `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0l5 15h15l-12 9 5 16-13-10-13 10 5-16L0 15h15z' fill='%23ffffff' fill-opacity='0.06'/%3E%3C/svg%3E")`;

interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch?: string;
  color: string;
  gradient: string;
}

const accounts: BankAccount[] = [
  {
    id: "1",
    bankName: "ธนาคารกสิกรไทย",
    accountName: "สภาเครือข่ายสิทธิมนุษยชน",
    accountNumber: "XXX-X-XXXXX-X",
    branch: "สาขา...",
    color: "#138f2d",
    gradient: "linear-gradient(135deg, #138f2d, #1ab344)",
  },
  {
    id: "2",
    bankName: "ธนาคารไทยพาณิชย์",
    accountName: "สภาเครือข่ายสิทธิมนุษยชน",
    accountNumber: "XXX-XXXXXX-X",
    branch: "สาขา...",
    color: "#4e2e8b",
    gradient: "linear-gradient(135deg, #4e2e8b, #7b52c2)",
  },
  {
    id: "3",
    bankName: "ธนาคารกรุงไทย",
    accountName: "สภาเครือข่ายสิทธิมนุษยชน",
    accountNumber: "XXX-X-XXXXX-X",
    branch: "สาขา...",
    color: "#1a5799",
    gradient: "linear-gradient(135deg, #1a5799, #2a7ad4)",
  },
];

// ===================== SVG Icons =====================
function IconHeart({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}

function IconCopy({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

function IconCheck({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function IconInfo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 110 20A10 10 0 0112 2z" />
    </svg>
  );
}

function IconBook({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3z" />
      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" />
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

// ===================== Mini Divider =====================
function OrnamentalDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-2">
      <div className="h-px w-12 md:w-20" style={{ background: "linear-gradient(90deg, transparent, var(--accent))" }} />
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="var(--accent)" stroke="none">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
      </svg>
      <div className="h-px w-12 md:w-20" style={{ background: "linear-gradient(90deg, var(--accent), transparent)" }} />
    </div>
  );
}

export default function BankAccounts() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (account: BankAccount) => {
    navigator.clipboard.writeText(account.accountNumber).then(() => {
      setCopiedId(account.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <section id="payment" className="py-24 px-4 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "60px 60px" }} />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-14">
          <span
            className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide mb-4 px-5 py-2 rounded-full"
            style={{
              background: "linear-gradient(135deg, #064a2a, #0d6b3f)",
              color: "#e8c95a",
              border: "1px solid rgba(200,162,60,0.3)",
            }}
          >
            <IconHeart className="w-4 h-4" />
            ชำระซากาต
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "var(--primary-dark)" }}>
            บัญชีรับซากาต
          </h2>
          <p className="text-lg mb-1" style={{ color: "var(--accent-dark)", fontFamily: "serif" }}>
            حساب الزكاة
          </p>
          <OrnamentalDivider />
          <p className="text-sm max-w-xl mx-auto mt-3" style={{ color: "var(--text-muted)" }}>
            โปรดโอนเงินซากาตมายังบัญชีด้านล่าง แล้วแจ้งการโอนพร้อมชื่อ-นามสกุล
            และประเภทซากาตมายังองค์กร
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-2xl overflow-hidden transition-all hover:shadow-xl group"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border-light)",
              }}
            >
              {/* Bank header with gradient */}
              <div
                className="relative px-5 py-5 overflow-hidden"
                style={{ background: acc.gradient }}
              >
                {/* Subtle star pattern */}
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: ISLAMIC_PATTERN, backgroundSize: "25px 25px" }} />
                <div className="relative z-10 flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 transition-transform group-hover:scale-110"
                    style={{
                      background: "rgba(255,255,255,0.2)",
                      border: "1px solid rgba(255,255,255,0.3)",
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    {acc.bankName.slice(7, 9)}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{acc.bankName}</p>
                    {acc.branch && (
                      <p className="text-white/60 text-xs">{acc.branch}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-medium mb-1" style={{ color: "var(--accent-dark)" }}>
                  ชื่อบัญชี
                </p>
                <p className="font-semibold text-sm mb-4" style={{ color: "var(--primary-dark)" }}>
                  {acc.accountName}
                </p>

                <p className="text-[11px] font-medium mb-1" style={{ color: "var(--accent-dark)" }}>
                  เลขที่บัญชี
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg tracking-wider" style={{ color: "var(--primary-dark)" }}>
                    {acc.accountNumber}
                  </p>
                  <button
                    onClick={() => handleCopy(acc)}
                    title="คัดลอกเลขบัญชี"
                    className="ml-auto flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium transition-all hover:shadow-md"
                    style={{
                      background: copiedId === acc.id
                        ? "linear-gradient(135deg, #064a2a, #0d6b3f)"
                        : "rgba(200,162,60,0.08)",
                      color: copiedId === acc.id ? "#e8c95a" : "var(--accent-dark)",
                      border: `1px solid ${copiedId === acc.id ? "rgba(200,162,60,0.3)" : "rgba(200,162,60,0.2)"}`,
                    }}
                  >
                    {copiedId === acc.id ? (
                      <>
                        <IconCheck />
                        คัดลอกแล้ว
                      </>
                    ) : (
                      <>
                        <IconCopy />
                        คัดลอก
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Note with Islamic decorative frame */}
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
              <IconInfo />
            </div>
            <div>
              <p className="text-xs font-semibold mb-1.5" style={{ color: "var(--accent-dark)" }}>
                หมายเหตุ
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                หลังโอนเงินกรุณาแจ้งชื่อ-นามสกุล, จำนวนเงิน, ประเภทซากาต 
                และสลิปการโอนมายังช่องทางติดต่อขององค์กร
                เพื่อออกใบรับรองการชำระซากาต
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
