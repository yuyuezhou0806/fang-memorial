"use client";

import { useState } from "react";

// 网易云外链播放器
// type=0 歌单, type=2 单曲, type=4 专辑
// auto=1 自动播放(部分浏览器仍会被静音策略拦截,需用户首次点击)
// height=66 紧凑高度

type Props = {
  /** 网易云歌单 ID (从 https://music.163.com/#/playlist?id=XXX 复制) */
  playlistId: string;
  /** 0=歌单 2=单曲 4=专辑 */
  type?: 0 | 2 | 4;
};

export function MusicPlayer({ playlistId, type = 0 }: Props) {
  const [open, setOpen] = useState(false);

  if (!playlistId) {
    return null;
  }

  const src = `//music.163.com/outchain/player?type=${type}&id=${playlistId}&auto=1&height=66`;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-bg-elevated/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 rounded-full bg-accent/15 px-3 py-1 text-xs text-accent transition hover:bg-accent/25"
          aria-expanded={open}
        >
          {open ? "收起" : "展开播放器"}
        </button>
        <span className="serif truncate text-sm text-ink-soft">
          24 小时 · 与同学一起怀念
        </span>
      </div>
      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-300 ${
          open ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-5xl px-4 pb-3">
          <iframe
            title="方大同 · 歌曲循环"
            src={src}
            frameBorder={0}
            // 网易云 outchain 推荐: width 330 / height 86 紧凑
            width="100%"
            height={86}
            allow="autoplay"
            className="rounded-md"
          />
        </div>
      </div>
    </div>
  );
}
