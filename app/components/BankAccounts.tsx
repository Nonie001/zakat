"use client";

import { useState } from "react";

interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
}

const accounts: BankAccount[] = [
  {
    id: "1",
    bankName: "ธนาคารอิสลามแห่งประเทศไทย",
    accountName: "สภาเครือข่ายช่วยเหลือมนุษยธรรม",
    accountNumber: "034-1-15959-1",
  },
];

// ===================== Icons (consistent w-4 h-4) =====================
function IconCopy() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconInfo() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 16v-4M12 8h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
    <section id="payment" className="py-20 px-4 bg-white">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 mb-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
            <IconHeart />
            ชำระซะกาต
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">บัญชีรับซะกาต</h2>
          <p className="text-sm text-emerald-700/40 mb-3 font-amiri">حساب الزكاة</p>
          <p className="text-sm text-gray-500">โปรดโอนเงินซะกาตมายังบัญชีด้านล่าง</p>
        </div>

        <div className="space-y-4">
          {accounts.map((acc) => (
            <div key={acc.id} className="rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-md">
              {/* Bank header */}
              <div className="px-5 py-4 bg-linear-to-r from-emerald-600 to-emerald-500">
                <p className="text-white font-semibold">{acc.bankName}</p>
              </div>

              <div className="p-5">
                <div className="mb-4">
                  <p className="text-xs text-gray-400 mb-1">ชื่อบัญชี</p>
                  <p className="font-medium text-gray-800">{acc.accountName}</p>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-400 mb-1">เลขที่บัญชี</p>
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-xl tracking-wider text-gray-900">{acc.accountNumber}</p>
                    <button
                      onClick={() => handleCopy(acc)}
                      title="คัดลอกเลขบัญชี"
                      className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200 ${
                        copiedId === acc.id
                          ? "bg-emerald-600 text-white shadow-md"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {copiedId === acc.id ? <><IconCheck /> คัดลอกแล้ว</> : <><IconCopy /> คัดลอก</>}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 leading-relaxed">
                    สำนักจุฬาราชมนตรี เพื่อซะกาต สภาเครือข่ายช่วยเหลือด้านมนุษยธรรม สำนักจุฬาราชมนตรี กองซะกาต
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Note */}
        <div className="mt-8 rounded-xl p-5 bg-gray-50 border border-gray-100 flex gap-4 items-start">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-700">
            <IconInfo />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-1">หมายเหตุ</p>
            <p className="text-sm text-gray-500 leading-relaxed">
              หลังโอนเงินกรุณาแจ้งชื่อ-นามสกุล จำนวนเงิน และสลิปการโอนมายังช่องทางติดต่อขององค์กร
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
