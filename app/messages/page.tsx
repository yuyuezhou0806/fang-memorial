import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/lib/supabase/types";
import { MessageBoard } from "./MessageBoard";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const initialMessages: Message[] = error
    ? []
    : ((data ?? []) as Message[]);

  return (
    <div className="bg-bg text-ink">
      {/* HERO ——————————————————————————————————————————————— */}
      <section className="relative isolate min-h-[340px] sm:min-h-[420px] overflow-hidden">
        <Image
          src="/images/portrait.jpg"
          alt="方大同 · 工作室"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_30%] opacity-90"
        />
        {/* 暗化 + 底部渐隐到主背景色 */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: `linear-gradient(180deg,
              rgba(0,0,0,0.55) 0%,
              rgba(0,0,0,0.30) 50%,
              rgba(26,23,21,0.0) 75%,
              rgba(26,23,21,1.0) 100%)`,
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 pt-24 pb-24 sm:pt-32 sm:pb-32">
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0ms" }}
          >
            <p className="serif text-sm tracking-widest text-white/80">
              留言板
            </p>
            <h1 className="serif mt-3 text-4xl text-white drop-shadow-md sm:text-5xl">
              写下心里的话
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/80 sm:text-base">
              可以是文字, 也可以是一段语音。<br />
              录下你想跟他说的话, 让大同听见。
            </p>
          </div>
        </div>
      </section>

      {/* BOARD ——————————————————————————————————————————————— */}
      <MessageBoard initialMessages={initialMessages} />
    </div>
  );
}
