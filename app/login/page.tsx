import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  return (
    <div className="bg-bg text-ink">
      <section className="relative isolate min-h-[240px] overflow-hidden bg-neutral-950">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `linear-gradient(180deg,
              #0d0805 0%,
              #2a1a0e 60%,
              #1A1715 100%
            )`,
          }}
        />
        <div className="relative mx-auto max-w-3xl px-6 pt-20 pb-16">
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0ms" }}
          >
            <p className="serif text-sm tracking-widest text-white/80">登录</p>
            <h1 className="serif mt-3 text-4xl text-white drop-shadow-md sm:text-5xl">
              用邮箱登录
            </h1>
            <p className="mt-4 max-w-xl text-sm text-white/80 sm:text-base">
              纪念品板块需要登录, 我们会把登录链接发到你的邮箱, 点击即可登入。
              <br />
              无需设密码, 无需重复注册。
            </p>
          </div>
        </div>
      </section>

      <LoginForm />
    </div>
  );
}
