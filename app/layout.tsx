import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { MusicPlayer } from "./components/MusicPlayer";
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
  const playlistId = process.env.NEXT_PUBLIC_NETEASE_PLAYLIST_ID ?? "";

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

        {/* 主内容容器,底部留出播放器空间 */}
        <main className="flex-1 pb-32">{children}</main>

        <MusicPlayer playlistId={playlistId} type={0} />
      </body>
    </html>
  );
}
