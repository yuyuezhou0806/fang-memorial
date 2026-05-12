import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function UserMenu() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-full bg-accent/15 px-3 py-1 text-xs text-accent transition hover:bg-accent/25 sm:text-sm"
      >
        登录
      </Link>
    );
  }

  const displayName = user.email?.split("@")[0] ?? "我";

  return (
    <div className="flex items-center gap-2 text-xs sm:text-sm">
      <span className="hidden truncate text-ink-soft sm:inline" title={user.email ?? ""}>
        {displayName}
      </span>
      <form action="/auth/sign-out" method="post">
        <button
          type="submit"
          className="rounded-full border border-line px-3 py-1 text-ink-soft transition hover:border-accent hover:text-ink"
        >
          退出
        </button>
      </form>
    </div>
  );
}
