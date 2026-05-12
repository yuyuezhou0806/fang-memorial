"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 进入网页 → 全屏遮罩 + "点击, 与他相伴" → 点击后开始循环播放本地 mp3。
 *
 * 为什么用本地 mp3 而不是网易云 iframe:
 *   - 网易云 outchain 在 iOS Safari 上常常只让部分曲目过审, 微信内置浏览器直接黑名单。
 *   - 本地 <audio> + 用户首次点击触发 play(), 是所有移动浏览器都接受的姿势。
 *
 * 微信 WebView 关键点: play() 必须在点击事件的同一个 tick 里同步调用。
 * 所以 <audio> 元素始终渲染 (用 hidden), 不能等 phase 切换再插入 DOM。
 *
 * tracks 在 layout.tsx 里用 fs 扫 public/audio/ 得到, 用户拖文件即可, 无需改代码。
 */

type Track = { src: string; title: string };

export function AudioExperience({ tracks }: { tracks: Track[] }) {
  type Phase = "loading" | "gate" | "playing";
  const [phase, setPhase] = useState<Phase>("loading");
  const [index, setIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("audio_gate_passed") === "1") {
      setPhase("playing");
    } else {
      setPhase("gate");
    }
  }, []);

  // 已经过过遮罩 (同 session 内刷新) → 尝试恢复播放。
  // 部分浏览器会拒绝, 那就静默, 用户可以手动重新点遮罩 (清 sessionStorage)。
  useEffect(() => {
    if (phase !== "playing") return;
    const el = audioRef.current;
    if (!el) return;
    el.play().catch(() => {
      // 自动播放被拒, 静默
    });
  }, [phase]);

  // 切到下一首时也要 play(), 因为 src 变了 audio 不会自动接着放
  useEffect(() => {
    if (phase !== "playing") return;
    const el = audioRef.current;
    if (!el) return;
    el.play().catch(() => {});
  }, [index]);

  function enter() {
    try {
      sessionStorage.setItem("audio_gate_passed", "1");
    } catch {
      // 隐私模式
    }
    // 关键: 在用户点击事件同步上下文里立刻 play(), 否则微信 WebView 会拒。
    const el = audioRef.current;
    if (el) {
      el.play().catch(() => {});
    }
    setPhase("playing");
  }

  function handleEnded() {
    if (tracks.length === 0) return;
    setIndex((i) => (i + 1) % tracks.length);
  }

  if (phase === "loading") return null;
  if (tracks.length === 0) return null;

  const current = tracks[index];

  return (
    <>
      {/* audio 元素始终渲染, 不挂条件, 这样 enter() 才能同步调到它 */}
      <audio
        ref={audioRef}
        src={current.src}
        onEnded={handleEnded}
        preload="auto"
        playsInline
        aria-hidden
        tabIndex={-1}
        style={{ position: "fixed", left: -9999, top: -9999, width: 1, height: 1 }}
      />

      {phase === "gate" && (
        <button
          type="button"
          onClick={enter}
          className="fixed inset-0 z-50 flex h-full w-full cursor-pointer flex-col items-center justify-center bg-neutral-950 text-center transition-opacity"
          aria-label="点击进入并开始播放"
        >
          <p className="serif text-sm tracking-[0.3em] text-white/60">
            致 · 方大同
          </p>
          <h2 className="serif mt-8 text-3xl text-white drop-shadow-md sm:text-4xl">
            点击,与他相伴
          </h2>
          <p className="mt-6 max-w-xs text-xs leading-relaxed text-white/50 sm:text-sm">
            音乐会循环陪伴你浏览每一页。<br />
            (浏览器要求需要先点一下才能开始播放声音)
          </p>
          <span className="mt-14 flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 text-accent transition group-hover:bg-accent/10">
            <svg viewBox="0 0 24 24" className="h-6 w-6 translate-x-0.5 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </>
  );
}
