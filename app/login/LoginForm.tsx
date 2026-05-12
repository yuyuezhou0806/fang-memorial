"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  const supabase = createClient();

  async function handleSubmit() {
    const addr = email.trim();
    if (!addr) {
      setErr("请输入邮箱");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) {
      setErr("邮箱格式看起来不对");
      return;
    }
    setSubmitting(true);
    setErr("");

    // 把 URL 上的 next 参数透传到 callback, 登录后回到原来想去的页
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next") ?? "/";
    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

    const { error } = await supabase.auth.signInWithOtp({
      email: addr,
      options: {
        emailRedirectTo: callbackUrl,
      },
    });

    setSubmitting(false);
    if (error) {
      setErr(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-24 sm:px-6">
      <section
        className="-mt-10 animate-fade-in-up rounded-2xl border border-line bg-bg-elevated p-6 shadow-2xl shadow-black/30 sm:p-8"
        style={{ animationDelay: "300ms" }}
      >
        {sent ? (
          <div className="text-center">
            <div className="serif text-xl text-ink">登录链接已发送</div>
            <p className="mt-3 text-sm text-ink-soft">
              请到 <span className="text-ink">{email}</span> 查收邮件,
              点击里面的链接即可登入。
            </p>
            <p className="mt-2 text-xs text-ink-soft/70">
              邮件可能在垃圾箱里, 链接有效期 1 小时。
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEmail("");
              }}
              className="mt-6 text-xs text-accent underline"
            >
              换一个邮箱
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
            className="space-y-5"
          >
            <div>
              <label className="serif mb-1 block text-sm text-ink">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-base text-ink outline-none focus:border-accent"
                required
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
              {submitting ? "发送中..." : "发送登录链接"}
            </button>

            <p className="text-center text-xs text-ink-soft/70">
              点击发送即代表你同意以邮箱标识自己的留言和纪念品。
              <br />
              本站不会用你的邮箱做任何营销。
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
