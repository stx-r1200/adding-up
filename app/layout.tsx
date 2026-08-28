import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "株価シグナル検知アプリ",
  description: "買い時シグナルを自動検知するスクリーニング・アラートアプリ（デモ）",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-8 text-xs text-slate-400">
          本アプリのデータはすべてデモ用サンプルデータであり、実在の銘柄・株価とは一切関係ありません。
        </footer>
      </body>
    </html>
  );
}
