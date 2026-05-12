import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Magic-link / OAuth 回调
// Supabase 邮件链接形如 https://<project>.supabase.co/auth/v1/verify?token=...&redirect_to=<origin>/auth/callback?code=xxx
// 我们在这里用 code 换 session, 然后跳回首页 (或 ?next= 指定路径)
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=invalid_or_expired`);
}
