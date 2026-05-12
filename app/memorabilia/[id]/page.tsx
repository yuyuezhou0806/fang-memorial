import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import type { Memorabilia, Comment } from "@/lib/supabase/types";
import { CommentSection } from "./CommentSection";

export const dynamic = "force-dynamic";

const CATEGORY_COLOR: Record<Memorabilia["category"], string> = {
  出售: "bg-rose-900/50  text-rose-200",
  求购: "bg-amber-900/50 text-amber-200",
  交换: "bg-emerald-900/50 text-emerald-200",
  展示: "bg-sky-900/50    text-sky-200",
};

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

export default async function MemorabiliaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: item, error },
    { data: comments },
    {
      data: { user: viewer },
    },
  ] = await Promise.all([
    supabase.from("memorabilia").select("*").eq("id", id).single(),
    supabase
      .from("comments")
      .select("*")
      .eq("memorabilia_id", id)
      .order("created_at", { ascending: true })
      .limit(200),
    supabase.auth.getUser(),
  ]);

  if (error || !item) notFound();

  const m = item as Memorabilia;
  const initialComments = (comments ?? []) as Comment[];

  return (
    <div className="bg-bg text-ink">
      {/* 顶部条 */}
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <Link
          href="/memorabilia"
          className="serif text-xs text-ink-soft hover:text-ink"
        >
          ← 返回纪念品列表
        </Link>
      </div>

      {/* 主体 */}
      <article className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6">
        <div
          className="animate-fade-in-up rounded-2xl border border-line bg-bg-elevated p-5 shadow-lg shadow-black/20 sm:p-8"
          style={{ animationDelay: "0ms" }}
        >
          <div className="mb-4 flex items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${CATEGORY_COLOR[m.category]}`}
            >
              {m.category}
            </span>
            <span className="text-xs text-ink-soft">
              发布于 {timeAgo(m.created_at)}
            </span>
          </div>
          <h1 className="serif text-2xl text-ink sm:text-3xl">{m.title}</h1>

          {/* 图片 */}
          {m.images && m.images.length > 0 && (
            <div className="mt-6 space-y-4">
              {m.images.map((src, i) => (
                <div
                  key={src}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-900"
                >
                  <Image
                    src={src}
                    alt={`${m.title} - 图 ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 800px, 100vw"
                    className="object-contain"
                    priority={i === 0}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 描述 */}
          <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink sm:text-base">
            {m.description}
          </div>

          {/* 联系方式 */}
          {m.contact && (
            <div className="mt-6 rounded-lg border border-accent/30 bg-accent/5 p-4">
              <div className="serif text-xs text-accent">联系方式</div>
              <div className="mt-1 break-all text-sm text-ink">{m.contact}</div>
            </div>
          )}

          <p className="mt-6 text-xs text-ink-soft/70">
            ⚠ 本站不参与交易, 请通过双方约定方式联系, 谨防诈骗。
          </p>
        </div>

        {/* 评论区 */}
        <CommentSection
          memorabiliaId={m.id}
          initialComments={initialComments}
          viewerId={viewer?.id ?? null}
        />
      </article>
    </div>
  );
}
