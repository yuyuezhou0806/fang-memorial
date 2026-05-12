"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import type { Memorabilia } from "@/lib/supabase/types";

const CATEGORIES: Memorabilia["category"][] = ["出售", "求购", "交换", "展示"];
const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;   // 5 MB

type PickedImage = {
  file: File;
  previewUrl: string;
  uploading?: boolean;
};

export function NewForm({ userId }: { userId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] =
    useState<Memorabilia["category"]>("展示");
  const [contact, setContact] = useState("");
  const [images, setImages] = useState<PickedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      setErr(`最多 ${MAX_IMAGES} 张图`);
      e.target.value = "";
      return;
    }
    const taken = files.slice(0, room);
    const tooBig = taken.find((f) => f.size > MAX_IMAGE_BYTES);
    if (tooBig) {
      setErr(`单张图最大 5 MB (${tooBig.name})`);
      e.target.value = "";
      return;
    }
    setErr("");
    setImages((prev) => [
      ...prev,
      ...taken.map((f) => ({
        file: f,
        previewUrl: URL.createObjectURL(f),
      })),
    ]);
    e.target.value = ""; // 允许同一文件再选
  }

  function removeImage(i: number) {
    setImages((prev) => {
      const next = [...prev];
      const [removed] = next.splice(i, 1);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return next;
    });
  }

  async function uploadOne(file: File): Promise<string> {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("memorabilia")
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      });
    if (upErr) throw upErr;
    const {
      data: { publicUrl },
    } = supabase.storage.from("memorabilia").getPublicUrl(fileName);
    return publicUrl;
  }

  async function handleSubmit() {
    const t = title.trim();
    const d = description.trim();
    if (!t) {
      setErr("请填标题");
      return;
    }
    if (!d) {
      setErr("请填描述");
      return;
    }
    if (t.length > 80 || d.length > 3000) {
      setErr("标题不超过 80 字, 描述不超过 3000 字");
      return;
    }

    setSubmitting(true);
    setErr("");

    try {
      // 1. 上传所有图片 (并行)
      const urls = await Promise.all(images.map((img) => uploadOne(img.file)));

      // 2. 插入数据库
      const { data, error } = await supabase
        .from("memorabilia")
        .insert({
          user_id: userId,
          title: t,
          description: d,
          category,
          images: urls.length ? urls : null,
          contact: contact.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;

      router.push(`/memorabilia/${data.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "发布失败");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      <section
        className="-mt-8 animate-fade-in-up rounded-2xl border border-line bg-bg-elevated p-5 shadow-2xl shadow-black/30 sm:p-8"
        style={{ animationDelay: "200ms" }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="space-y-5"
        >
          {/* 类别 */}
          <div>
            <label className="serif mb-2 block text-sm text-ink">类别</label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setCategory(c)}
                    className={[
                      "rounded-lg border px-3 py-2 text-sm transition",
                      active
                        ? "border-accent bg-accent/15 text-ink"
                        : "border-line bg-bg text-ink-soft hover:border-accent/50",
                    ].join(" ")}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 标题 */}
          <div>
            <label className="serif mb-1 block text-sm text-ink">
              标题 <span className="text-ink-soft">(80 字内)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              placeholder="比如: 2014 年 JTW 北京演唱会票根"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-base text-ink outline-none focus:border-accent"
              required
            />
          </div>

          {/* 描述 */}
          <div>
            <label className="serif mb-1 block text-sm text-ink">
              描述 <span className="text-ink-soft">(3000 字内)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={3000}
              rows={5}
              placeholder="说明品相 / 数量 / 价位 / 期望交换品..."
              className="w-full resize-none rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent sm:text-base"
              required
            />
            <p className="mt-1 text-right text-xs text-ink-soft">
              {description.length} / 3000
            </p>
          </div>

          {/* 图片 */}
          <div>
            <label className="serif mb-2 block text-sm text-ink">
              图片 <span className="text-ink-soft">(最多 {MAX_IMAGES} 张, 单张 ≤ 5MB)</span>
            </label>
            {images.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {images.map((img, i) => (
                  <div
                    key={img.previewUrl}
                    className="relative aspect-square overflow-hidden rounded-lg border border-line"
                  >
                    <Image
                      src={img.previewUrl}
                      alt={`已选 ${i + 1}`}
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-xs text-white hover:bg-black/90"
                      aria-label="删除"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center rounded-lg border border-dashed border-line bg-bg px-3 py-6 text-sm text-ink-soft hover:border-accent hover:text-ink"
              >
                + 添加图片 ({images.length} / {MAX_IMAGES})
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePick}
              className="hidden"
            />
          </div>

          {/* 联系方式 */}
          <div>
            <label className="serif mb-1 block text-sm text-ink">
              联系方式 <span className="text-ink-soft">(可选, 微信号 / 邮箱 / 私信)</span>
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              maxLength={200}
              placeholder="比如: 微信 xxx, 或留空让大家通过评论联系"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-base text-ink outline-none focus:border-accent"
            />
          </div>

          {err && (
            <p className="rounded-lg bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
              {err}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-accent px-6 py-3 text-sm text-white shadow-sm transition hover:bg-accent/90 disabled:opacity-50"
          >
            {submitting ? "发布中..." : "发布"}
          </button>

          <p className="text-center text-xs text-ink-soft/70">
            本站仅提供信息展示, 不参与交易。
            <br />
            请自行核实对方身份, 谨防诈骗。
          </p>
        </form>
      </section>
    </div>
  );
}
