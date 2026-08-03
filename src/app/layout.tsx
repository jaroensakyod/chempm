import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "CHEM P'M | ระบบเรียน วิเคราะห์ และผลิตชีทเคมี",
  description:
    "ระบบรวมบทเรียน โจทย์ต้นฉบับ วิเคราะห์แนวข้อสอบ และผลิตหนังสือเคมี CHEM P'M",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
