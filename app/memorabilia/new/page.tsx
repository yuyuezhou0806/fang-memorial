import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NewForm } from "./NewForm";

export const dynamic = "force-dynamic";

export default async function NewMemorabiliaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/memorabilia/new");
  }

  return (
    <div className="bg-bg text-ink">
      <section className="relative isolate min-h-[200px] overflow-hidden bg-neutral-950">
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
        <div className="relative mx-auto max-w-3xl px-6 pt-16 pb-12">
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0ms" }}
          >
            <Link
              href="/memorabilia"
              className="serif text-xs text-white/60 hover:text-white"
            >
              ← 返回纪念品列表
            </Link>
            <h1 className="serif mt-3 text-3xl text-white drop-shadow-md sm:text-4xl">
              发布一件纪念品
            </h1>
            <p className="mt-3 max-w-xl text-sm text-white/80">
              CD / 票根 / 周边 / 自制礼物, 上传图片填好描述, 让大家看见。
            </p>
          </div>
        </div>
      </section>

      <NewForm userId={user.id} />
    </div>
  );
}
