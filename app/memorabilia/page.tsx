import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import type { Memorabilia } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

function timeAgoFromString(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

const CATEGORY_COLOR: Record<Memorabilia["category"], string> = {
  出售: "bg-rose-900/50  text-rose-200",
  求购: "bg-amber-900/50 text-amber-200",
  交换: "bg-emerald-900/50 text-emerald-200",
  展示: "bg-sky-900/50    text-sky-200",
};

export default async function MemorabiliaPage() {
  const supabase = await createClient();

  const [{ data: items, error }, userRes] = await Promise.all([
    supabase
      .from("memorabilia")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(60),
    supabase.auth.getUser(),
  ]);

  const list: Memorabilia[] = error ? [] : ((items ?? []) as Memorabilia[]);
  const user = userRes.data.user;

  return (
    <div className="bg-bg text-ink">
      {/* HERO ——————————————————————————————————————————————— */}
      <section className="relative isolate min-h-[300px] sm:min-h-[380px] overflow-hidden">
        <Image
          src="/images/wonderland.jpg"
          alt="纪念品交流"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center opacity-80"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: `linear-gradient(180deg,
              rgba(0,0,0,0.55) 0%,
              rgba(0,0,0,0.35) 50%,
              rgba(26,23,21,0.0) 75%,
              rgba(26,23,21,1.0) 100%)`,
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pt-20 pb-20 sm:pt-28 sm:pb-24">
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0ms" }}
          >
            <p className="serif text-sm tracking-widest text-white/80">
              纪念品 · 交流
            </p>
            <h1 className="serif mt-3 text-4xl text-white drop-shadow-md sm:text-5xl">
              签名 CD、票根、自制周边
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/80 sm:text-base">
              出售、求购、交换、或只是想分享给大家看 — 都在这里。
            </p>
            <div className="mt-6">
              <Link
                href={user ? "/memorabilia/new" : "/login?next=/memorabilia/new"}
                className="inline-block rounded-full bg-accent px-5 py-2.5 text-sm text-white shadow-md transition hover:bg-accent/90"
              >
                {user ? "+ 我也要发一个" : "登录后发布"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SAFETY NOTICE ———————————————————————————————————————— */}
      <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <p className="rounded-lg border border-amber-900/40 bg-amber-950/30 px-4 py-2 text-xs text-amber-200/80">
          ⚠ 本站不参与任何交易, 仅提供信息展示。请通过双方自行约定的方式联系, 谨防诈骗。
        </p>
      </section>

      {/* LIST ————————————————————————————————————————————— */}
      <section className="mx-auto max-w-5xl px-4 pt-8 pb-24 sm:px-6">
        <div
          className="mb-6 flex animate-fade-in-up items-end justify-between"
          style={{ animationDelay: "300ms" }}
        >
          <h2 className="serif text-2xl text-ink">最近的纪念品</h2>
          <span className="text-sm text-ink-soft">共 {list.length} 件</span>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-bg-elevated/40 p-10 text-center text-ink-soft">
            还没有人发布, 来当第一个吧。
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m, i) => {
              const cover = m.images?.[0];
              return (
                <li
                  key={m.id}
                  style={{ animationDelay: `${500 + Math.min(i, 8) * 80}ms` }}
                  className="animate-fade-in-up overflow-hidden rounded-2xl border border-line bg-bg-elevated shadow-md shadow-black/20 transition hover:-translate-y-0.5"
                >
                  <Link href={`/memorabilia/${m.id}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={m.title}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-ink-soft/60">
                          (无图)
                        </div>
                      )}
                      <span
                        className={`absolute left-3 top-3 rounded-full px-2 py-0.5 text-xs ${CATEGORY_COLOR[m.category]}`}
                      >
                        {m.category}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="serif line-clamp-1 text-base text-ink">
                        {m.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                        {m.description}
                      </p>
                      <p className="mt-3 text-xs text-ink-soft/70">
                        {timeAgoFromString(m.created_at)}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
