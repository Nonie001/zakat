import type { Metadata } from "next";
import { Prompt, Amiri } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "คำนวณซะกาต — กองซะกาต สำนักจุฬาราชมนตรี",
  description:
    "คำนวณซะกาตมาล ซะกาตฟิตเราะห์ ซะกาตทองคำ และซะกาตการค้า โดยสภาเครือข่ายช่วยเหลือด้านมนุษยธรรม สำนักจุฬาราชมนตรี กองซะกาต",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${prompt.variable} ${amiri.variable} antialiased font-prompt`}>
        {children}
      </body>
    </html>
  );
}
