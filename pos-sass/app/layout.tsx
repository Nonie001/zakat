import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["latin", "thai"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Easy POS — ระบบจัดการร้านค้าออนไลน์ ใช้งานง่าย",
  description:
    "Easy POS ระบบ POS ออนไลน์ ใช้งานง่าย จัดการสินค้า ขายของ ดูรายงานยอดขาย ทดลองใช้ฟรี 1 เดือน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${prompt.className} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
