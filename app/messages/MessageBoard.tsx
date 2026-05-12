"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/lib/supabase/types";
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

function initialFromName(name: string) {
  return name.trim().slice(0, 2);
}

export function MessageBoard({
  initialMessages,
}: {
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [nickname, setNickname] = useState("");
  const [mode, setMode] = useState<Mode>("text");
  const [content, setContent] = useState("");
  const [recordedVoice, setRecordedVoice] = useState<RecordedVoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [justSubmitted, setJustSubmitted] = useState<string | null>(null);

  const supabase = createClient();

  // Realtime
  useEffect(() => {
    const ch = supabase
      .channel("messages:insert")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const m = payload.new as Message;
          setMessages((prev) =>
            prev.find((x) => x.id === m.id) ? prev : [m, ...prev],
          );
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [supabase]);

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
    const nick = nickname.trim();
    if (!nick) {
      setErr("请填写昵称");
      return;
    }
    if (nick.length > 30) {
      setErr("昵称最多 30 字");
      return;
    }

    setSubmitting(true);
    setErr("");

    try {
      let voice_url: string | null = null;
      let voice_duration: number | null = null;
      let textContent: string | null = null;

      if (mode === "text") {
        const c = content.trim();
        if (!c) throw new Error("请写点什么再提交");
        if (c.length > 2000) throw new Error("内容最多 2000 字");
        textContent = c;
      } else {
        if (!recordedVoice) throw new Error("请先录音并点「用这段」");
        voice_url = await uploadVoice(recordedVoice);
        voice_duration = recordedVoice.duration;
      }

      const { data, error } = await supabase
        .from("messages")
        .insert({
          nickname: nick,
          content: textContent,
          voice_url,
          voice_duration,
        })
        .select()
        .single();

      if (error) throw error;

      const inserted = data as Message;
      setMessages((prev) =>
        prev.find((m) => m.id === inserted.id) ? prev : [inserted, ...prev],
      );
      setJustSubmitted(inserted.id);
      setTimeout(() => setJustSubmitted(null), 3500);

      // reset 输入但保留 nickname
      setContent("");
      setRecordedVoice(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      {/* 表单卡片 */}
      <section
        className="-mt-16 mb-16 animate-fade-in-up rounded-2xl border border-white/10 bg-neutral-900/80 p-5 shadow-2xl backdrop-blur sm:p-8"
        style={{ animationDelay: "300ms" }}
      >
        <div className="space-y-5">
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
              className="w-full rounded-lg border border-white/15 bg-neutral-950 px-3 py-2 text-base text-white placeholder:text-white/30 outline-none focus:border-accent"
              required
            />
          </div>

          {/* 模式切换 (手机端: 大按钮) */}
          <div>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-neutral-950 p-1">
              <button
                type="button"
                onClick={() => setMode("text")}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  mode === "text"
                    ? "bg-accent/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                ✍ 写文字
              </button>
              <button
                type="button"
                onClick={() => setMode("voice")}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  mode === "voice"
                    ? "bg-accent/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                🎙 录语音
              </button>
            </div>
          </div>

          {/* 文字 / 语音 输入区 */}
          {mode === "text" ? (
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={2000}
                rows={5}
                placeholder="想对他说的话, 想分享的故事..."
                className="w-full resize-none rounded-lg border border-white/15 bg-neutral-950 px-3 py-3 text-base text-white placeholder:text-white/30 outline-none focus:border-accent"
              />
              <p className="mt-1 text-right text-xs text-white/40">
                {content.length} / 2000
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <VoiceRecorder
                onRecorded={setRecordedVoice}
                onClear={() => setRecordedVoice(null)}
                maxDuration={60}
              />
              {recordedVoice && (
                <p className="text-xs text-emerald-300/90">
                  ✓ 已确认这段录音 ({recordedVoice.duration} 秒), 点下方按钮提交
                </p>
              )}
            </div>
          )}

          {err && (
            <p className="rounded-lg bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
              {err}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full rounded-full bg-accent px-6 py-3 text-sm text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50 sm:w-auto"
          >
            {submitting
              ? mode === "voice"
                ? "上传语音中..."
                : "提交中..."
              : "留下这条话"}
          </button>
        </div>
      </section>

      {/* 留言列表 */}
      <section>
        <div
          className="mb-6 flex animate-fade-in-up items-end justify-between"
          style={{ animationDelay: "600ms" }}
        >
          <h2 className="serif text-2xl text-white">大家说的话</h2>
          <span className="text-sm text-white/60">
            共 {messages.length} 条
          </span>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-neutral-900/40 p-10 text-center text-white/60">
            还没有人留言, 来留第一条吧。
          </div>
        ) : (
          <ul className="space-y-4">
            {messages.map((m, i) => {
              const isNew = justSubmitted === m.id;
              const delay = isNew ? 0 : 800 + Math.min(i, 8) * 80;
              return (
                <li
                  key={m.id}
                  style={{ animationDelay: `${delay}ms` }}
                  className={[
                    "rounded-2xl border border-white/10 bg-neutral-900/60 p-4 shadow-sm backdrop-blur-sm sm:p-5",
                    isNew
                      ? "animate-flower-drop ring-2 ring-accent/70"
                      : "animate-fade-in-up",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm text-accent">
                      {initialFromName(m.nickname)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="serif text-base text-white">
                        {m.nickname}
                      </div>
                      <div className="text-xs text-white/40">
                        {timeAgo(m.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* 内容 */}
                  <div className="mt-3">
                    {m.content && (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/80 sm:text-base">
                        {m.content}
                      </p>
                    )}
                    {m.voice_url && (
                      <div className={m.content ? "mt-3" : ""}>
                        <VoicePlayer
                          src={m.voice_url}
                          duration={m.voice_duration}
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
