"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 지금 열려 있는 사이트 주소 (내 컴퓨터면 http://localhost:3000, Vercel이면 그 주소)
async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto =
    h.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// "구글로 계속하기" 버튼: Supabase에 구글 로그인을 요청하고 구글 화면으로 보낸다.
export async function signInWithGoogle() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteOrigin()}/auth/callback`,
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
