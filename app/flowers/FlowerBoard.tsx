"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Flower } from "@/lib/supabase/types";

type FlowerType = Flower["flower_type"];

const FLOWER_TYPES: Array<{
  type: FlowerType;
  symbol: string;
  label: string;
  color: string;
}> = [
  { type: "白菊", symbol: "✿", label: "白菊", color: "text-stone-100" },
  { type: "百合", symbol: "❀", label: "百合", color: "text-amber-200" },
  { type: "玫瑰", symbol: "❤", label: "玫瑰", color: "text-rose-400" },
  { type: "星星", symbol: "✦", label: "星星", color: "text-yellow-300" },
];

const symbolOf = (t: FlowerType) =>
  FLOWER_TYPES.find((f) => f.type === t)?.symbol ?? "✿";
const colorOf = (t: FlowerType) =>
  FLOWER_TYPES.find((f) => f.type === t)?.color ?? "text-stone-100";

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

export function FlowerBoard({
  initialFlowers,
}: {
  initialFlowers: Flower[];
}) {
  const [flowers, setFlowers] = useState<Flower[]>(initialFlowers);
  const [nickname, setNickname] = useState("");
  const [flowerType, setFlowerType] = useState<FlowerType>("白菊");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [justSubmitted, setJustSubmitted] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const ch = supabase
      .channel("flowers:insert")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "flowers" },
        (payload) => {
          const newFlower = payload.new as Flower;
          setFlowers((prev) =>
            prev.find((f) => f.id === newFlower.id) ? prev : [newFlower, ...prev],
          );
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [supabase]);

  async function handleSubmit() {
    const nick = nickname.trim();
    const msg = message.trim();
    if (!nick) {
      setErr("请填写昵称");
      return;
    }
    if (nick.length > 30) {
      setErr("昵称最多 30 字");
      return;
    }
    if (msg.length > 500) {
      setErr("祝福语最多 500 字");
      return;
    }
    setSubmitting(true);
    setErr("");

    const { data, error } = await supabase
      .from("flowers")
      .insert({
        nickname: nick,
        flower_type: flowerType,
        message: msg || null,
      })
      .select()
      .single();

    setSubmitting(false);

    if (error) {
      setErr(error.message);
      return;
    }

    const inserted = data as Flower;
    setFlowers((prev) =>
      prev.find((f) => f.id === inserted.id) ? prev : [inserted, ...prev],
    );
    setJustSubmitted(inserted.id);
    setTimeout(() => setJustSubmitted(null), 3500);

    setMessage("");
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24">
      {/* 表单卡片 */}
      <section
        className="-mt-16 mb-16 animate-fade-in-up rounded-2xl border border-white/10 bg-neutral-900/80 p-6 shadow-2xl backdrop-blur sm:p-8"
        style={{ animationDelay: "300ms" }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="space-y-5"
        >
          <div>
            <label className="serif mb-1 block text-sm text-white/90">
              你的名字
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="昵称, 30 字以内"
              maxLength={30}
              className="w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-accent"
              required
            />
          </div>

          <div>
            <label className="serif mb-2 block text-sm text-white/90">
              选一种花
            </label>
            <div className="grid grid-cols-4 gap-2">
              {FLOWER_TYPES.map((f) => {
                const active = flowerType === f.type;
                return (
                  <button
                    type="button"
                    key={f.type}
                    onClick={() => setFlowerType(f.type)}
                    className={[
                      "flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs transition",
                      active
                        ? "border-accent bg-accent/15 text-white"
                        : "border-white/10 bg-neutral-950 text-white/60 hover:border-white/30 hover:text-white/80",
                    ].join(" ")}
                  >
                    <span className={`text-2xl ${f.color}`}>{f.symbol}</span>
                    <span>{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="serif mb-1 block text-sm text-white/90">
              想说的话 <span className="text-white/50">(可选, 500 字内)</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="比如: 谢谢你写过的歌, 陪我走过那些夜晚。"
              className="w-full resize-none rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-accent"
            />
            <p className="mt-1 text-right text-xs text-white/40">
              {message.length} / 500
            </p>
          </div>

          {err && (
            <p className="rounded-lg bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
              {err}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-accent px-6 py-3 text-sm text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50 sm:w-auto"
          >
            {submitting ? "献花中..." : "献一束花"}
          </button>
        </form>
      </section>

      {/* 花墙 */}
      <section>
        <div
          className="mb-6 flex animate-fade-in-up items-end justify-between"
          style={{ animationDelay: "600ms" }}
        >
          <h2 className="serif text-2xl text-white">花墙</h2>
          <span className="text-sm text-white/60">共 {flowers.length} 朵</span>
        </div>

        {flowers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-neutral-900/40 p-10 text-center text-white/60">
            还没有花朵, 来献第一束吧。
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {flowers.map((f, i) => {
              const isNew = justSubmitted === f.id;
              // 老卡片首批 stagger 错开 80ms, 9 张后统一
              const delay = isNew ? 0 : 800 + Math.min(i, 8) * 80;
              return (
                <li
                  key={f.id}
                  style={{ animationDelay: `${delay}ms` }}
                  className={[
                    "rounded-2xl border border-white/10 bg-neutral-900/60 p-4 shadow-sm backdrop-blur-sm",
                    isNew
                      ? "animate-flower-drop ring-2 ring-accent/70"
                      : "animate-fade-in-up",
                  ].join(" ")}
                >
                  <div className="flex items-baseline gap-2">
                    <span className={`text-2xl ${colorOf(f.flower_type)}`}>
                      {symbolOf(f.flower_type)}
                    </span>
                    <span className="serif text-base text-white">
                      {f.nickname}
                    </span>
                  </div>
                  {f.message && (
                    <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-white/70">
                      {f.message}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-white/40">
                    {timeAgo(f.created_at)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
