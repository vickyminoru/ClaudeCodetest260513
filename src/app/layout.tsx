import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "岩倉 iwakura — まず、受け止めます",
  description:
    "人生の混乱期、体調やメンタルの不調に、まず受け止めるAIカウンセリングの居場所。経営者・フリーランス・役員など、雇用に守られていない立場の方へ。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <Header />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
