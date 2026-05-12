import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { AudioExperience } from "./components/AudioExperience";
import { UserMenu } from "./components/UserMenu";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "致 方大同 — 因为你 而精彩",
  description:
    "纪念方大同 (1983–2025) — 24小时音乐陪伴, 歌迷献花, 留言, 纪念品交流。",
  openGraph: {
    title: "致 方大同 — 因为你 而精彩",
    description: "我们因为你的歌, 走过许多日夜。",
    type: "website",
  },
};

const NAV = [
  { href: "/", label: "首页" },
  { href: "/flowers", label: "献花" },
  { href: "/messages", label: "留言" },
  { href: "/memorabilia", label: "纪念品" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 扫描 public/audio/ 下的 mp3 (build 时执行)。用户拖文件即可, 无需改代码。
  // 文件名按字典序排, 想控顺序就改文件名前缀 (01_, 02_ ...)
  const audioDir = path.join(process.cwd(), "public", "audio");
  const tracks = fs.existsSync(audioDir)
    ? fs
        .readdirSync(audioDir)
        .filter((f) => /\.(mp3|m4a|aac|ogg|wav)$/i.test(f))
        .sort()
        .map((f) => ({
          src: `/audio/${encodeURIComponent(f)}`,
          title: f.replace(/\.[^.]+$/, ""),
        }))
    : [];

  return (
    <html lang="zh-CN" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link
              href="/"
              className="serif shrink-0 text-base text-ink sm:text-lg"
            >
              致 · 方大同
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <ul className="flex items-center gap-0.5 text-sm sm:gap-2">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className="rounded-full px-2 py-1 text-ink-soft transition hover:bg-accent-soft hover:text-ink sm:px-3"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <UserMenu />
            </div>
          </nav>
        </header>

        {/* 主内容容器 */}
        <main className="flex-1">{children}</main>

        <AudioExperience tracks={tracks} />
      </body>
    </html>
  );
}
