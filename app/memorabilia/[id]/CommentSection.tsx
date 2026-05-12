"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Comment } from "@/lib/supabase/types";
import {
  VoiceRecorder,
  type RecordedVoice,
} from "@/app/components/VoiceRecorder";
import { VoicePlayer } from "@/app/components/VoicePlayer";

type Mode = "text" | "voice";

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

export function CommentSection({
  memorabiliaId,
  initialComments,
  viewerId,
}: {
  memorabiliaId: string;
  initialComments: Comment[];
  viewerId: string | null;
}) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [mode, setMode] = useState<Mode>("text");
  const [content, setContent] = useState("");
  const [recordedVoice, setRecordedVoice] = useState<RecordedVoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  const supabase = createClient();

  useEffect(() => {
    const ch = supabase
      .channel(`comments:${memorabiliaId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `memorabilia_id=eq.${memorabiliaId}`,
        },
        (payload) => {
          const c = payload.new as Comment;
          setComments((prev) =>
            prev.find((x) => x.id === c.id) ? prev : [...prev, c],
          );
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [supabase, memorabiliaId]);

  async function uploadVoice(voice: RecordedVoice) {
    const fileName = `${crypto.randomUUID()}.${voice.ext}`;
    const { error: upErr } = await supabase.storage
      .from("voices")
      .upload(fileName, voice.blob, {
        contentType: voice.mimeType,
        upsert: false,
      });
    if (upErr) throw upErr;
    const {
      data: { publicUrl },
    } = supabase.storage.from("voices").getPublicUrl(fileName);
    return publicUrl;
  }

  async function handleSubmit() {
    if (!viewerId) return;

    setSubmitting(true);
    setErr("");

    try {
      let voice_url: string | null = null;
      let voice_duration: number | null = null;
      let textContent: string | null = null;

      if (mode === "text") {
        const c = content.trim();
        if (!c) throw new Error("请写点什么再发");
        textContent = c;
      } else {
        if (!recordedVoice) throw new Error("请先录音并点「用这段」");
        voice_url = await uploadVoice(recordedVoice);
        voice_duration = recordedVoice.duration;
      }

      const { data, error } = await supabase
        .from("comments")
        .insert({
          memorabilia_id: memorabiliaId,
          user_id: viewerId,
          content: textContent,
          voice_url,
          voice_duration,
        })
        .select()
        .single();

      if (error) throw error;

      const inserted = data as Comment;
      setComments((prev) =>
        prev.find((c) => c.id === inserted.id) ? prev : [...prev, inserted],
      );
      setContent("");
      setRecordedVoice(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "评论失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="serif mb-4 text-xl text-ink">
        讨论 <span className="ml-2 text-sm text-ink-soft">{comments.length}</span>
      </h2>

      {/* 已有评论 */}
      {comments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-bg-elevated/40 p-8 text-center text-sm text-ink-soft">
          还没有人评论, 来发第一条吧。
        </div>
      ) : (
        <ul className="space-y-3">
          {comments.map((c, i) => (
            <li
              key={c.id}
              style={{ animationDelay: `${300 + Math.min(i, 8) * 80}ms` }}
              className="animate-fade-in-up rounded-2xl border border-line bg-bg-elevated p-4 shadow-sm"
            >
              <div className="text-xs text-ink-soft">
                {timeAgo(c.created_at)}
              </div>
              {c.content && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink sm:text-base">
                  {c.content}
                </p>
              )}
              {c.voice_url && (
                <div className={c.content ? "mt-3" : "mt-2"}>
                  <VoicePlayer src={c.voice_url} duration={c.voice_duration} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* 评论表单 */}
      <div className="mt-8 rounded-2xl border border-line bg-bg-elevated p-5 sm:p-6">
        {!viewerId ? (
          <div className="text-center">
            <p className="text-sm text-ink-soft">登录后即可发表评论</p>
            <Link
              href={`/login?next=/memorabilia/${memorabiliaId}`}
              className="mt-3 inline-block rounded-full bg-accent px-5 py-2 text-sm text-white hover:bg-accent/90"
            >
              去登录
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-bg p-1">
              <button
                type="button"
                onClick={() => setMode("text")}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  mode === "text"
                    ? "bg-accent/15 text-ink"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                ✍ 写文字
              </button>
              <button
                type="button"
                onClick={() => setMode("voice")}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  mode === "voice"
                    ? "bg-accent/15 text-ink"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                🎙 录语音
              </button>
            </div>

            {mode === "text" ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={2000}
                rows={3}
                placeholder="发表评论..."
                className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-base text-ink outline-none focus:border-accent"
              />
            ) : (
              <div className="space-y-2">
                <VoiceRecorder
                  onRecorded={setRecordedVoice}
                  onClear={() => setRecordedVoice(null)}
                  maxDuration={60}
                />
                {recordedVoice && (
                  <p className="text-xs text-emerald-300/90">
                    ✓ 已确认这段录音 ({recordedVoice.duration} 秒)
                  </p>
                )}
              </div>
            )}

            {err && (
              <p className="rounded-lg bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
                {err}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-accent px-6 py-2.5 text-sm text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50 sm:w-auto"
            >
              {submitting
                ? mode === "voice"
                  ? "上传中..."
                  : "提交中..."
                : "发表评论"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
