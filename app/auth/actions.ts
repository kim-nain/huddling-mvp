"use server";

import { redirect } from "next/navigation";
import { canUseGoogleDirectly, startGoogleLogin } from "@/lib/google-login";
import { siteOrigin } from "@/lib/site-origin";
import { createClient } from "@/lib/supabase/server";

// "구글로 계속하기" 버튼: 구글 계정 고르기 화면으로 보낸다.
export async function signInWithGoogle() {
  const origin = await siteOrigin();
  if (canUseGoogleDirectly(origin)) redirect(await startGoogleLogin(origin));

  // 구글 키가 없거나 등록하지 않은 주소면 Supabase를 거쳐 로그인한다.
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      // 로그인할 때마다 구글 계정을 고르게 한다. 없으면 마지막 계정으로 바로 로그인된다.
      queryParams: { prompt: "select_account" },
    },
  });

  if (error || !data.url) {
    console.error("구글 로그인 시작 실패:", error?.message);
    redirect("/?error=login");
  }

  redirect(data.url);
}

// "로그아웃" 버튼: 로그인 쿠키를 지우고 첫 화면으로 돌아간다.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
