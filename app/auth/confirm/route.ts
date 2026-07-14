import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  const supabase = await createClient();

  // Helper function to check role or admin email
  const getRedirectUrl = (user: any, fallbackUrl: string) => {
    if (user) {
      const email = user.email || "";
      const role = user.user_metadata?.role;
      if (role === "admin" || email.includes("admin") || email === "admin@admin.com") {
        return "/admin";
      }
    }
    return fallbackUrl;
  };

  // 1. Jika menggunakan Flow OTP (token_hash & type)
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("Mahasiswa").upsert(
          { id: user.id, email: user.email },
          { onConflict: "id" }
        );
        const targetUrl = getRedirectUrl(user, next);
        redirect(targetUrl);
      }
      redirect(next);
    } else {
      redirect(`/auth/error?error=${error?.message}`);
    }
  }

  // 2. Jika menggunakan Flow PKCE (code) -> Standar Supabase terbaru
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("Mahasiswa").upsert(
          { id: user.id, email: user.email },
          { onConflict: "id" }
        );
        const targetUrl = getRedirectUrl(user, next);
        redirect(targetUrl);
      }
      redirect(next);
    } else {
      redirect(`/auth/error?error=${error?.message}`);
    }
  }

  // redirect ke halaman error jika tidak ada token maupun code
  redirect(`/auth/error?error=No token hash, code, or type`);
}


