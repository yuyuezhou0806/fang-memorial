import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import type { Flower } from "@/lib/supabase/types";
import { FlowerBoard } from "./FlowerBoard";

export const dynamic = "force-dynamic";

export default async function FlowersPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("flowers")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const initialFlowers: Flower[] = error ? [] : ((data ?? []) as Flower[]);

  return (
    <div className="bg-neutral-950 text-white">
      {/* HERO ——————————————————————————————————————————————— */}
      <section className="relative isolate min-h-[360px] sm:min-h-[440px] overflow-hidden">
        <Image
          src="/images/flowers-bg.png"
          alt="方大同 · 钢琴"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center opacity-90"
        />
        {/* 暗化 + 底部渐隐到深色 (与下方 FlowerBoard 衔接) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: `linear-gradient(180deg,
              rgba(0,0,0,0.55) 0%,
              rgba(0,0,0,0.35) 50%,
              rgba(10,10,10,0.0) 75%,
              rgba(10,10,10,1.0) 100%)`,
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pt-24 pb-24 sm:pt-32 sm:pb-32">
          <div className="animate-fade-in-up" style={{ animationDelay: "0ms" }}>
            <p className="serif text-sm tracking-widest text-white/80">献花墙</p>
            <h1 className="serif mt-3 text-4xl text-white drop-shadow-md sm:text-5xl">
              献一束花给他
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/80 sm:text-base">
              写下你的名字, 选一种花型, 留一句心里话。<br />
              它会一直挂在墙上, 跟其他歌迷的花一起。
            </p>
          </div>
        </div>
      </section>

      {/* BOARD ——————————————————————————————————————————————— */}
      <FlowerBoard initialFlowers={initialFlowers} />
    </div>
  );
}
