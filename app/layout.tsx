import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import "./globals.css";

const sarabun = Sarabun({
  variable: "--font-sarabun",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "คำนวณซากาต — สภาเครือข่ายสิทธิมนุษยชน",
  description:
    "คำนวณซากาตมาล ซากาตฟิตเราะห์ ซากาตทองคำ และซากาตการค้า โดยสภาเครือข่ายสิทธิมนุษยชน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${sarabun.variable} antialiased font-sarabun`}>
        {children}
      </body>
    </html>
  );
}
