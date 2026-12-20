import { NextResponse, type NextRequest } from "next/server";
import { canUseGoogleDirectly, finishGoogleLogin } from "@/lib/google-login";
import { siteOrigin } from "@/lib/site-origin";
import { createClient } from "@/lib/supabase/server";

// 구글에서 계정을 고르면 이 주소로 돌아온다. 화면은 없다.
// 구글의 로그인 증명을 Supabase에 보여 주고 로그인 상태(쿠키)로 바꾼 뒤 첫 화면으로 보낸다.
export async function GET(request: NextRequest) {
  const origin = await siteOrigin();
  try {
    if (!canUseGoogleDirectly(origin)) throw new Error("구글 키가 없음");
    const proof = await finishGoogleLogin(origin, request.nextUrl.searchParams);
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithIdToken(proof);
    if (error) throw error;
    return NextResponse.redirect(new URL("/", origin));
  } catch (error) {
    console.error(
      "구글 로그인 처리 실패:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.redirect(new URL("/?error=login", origin));
  }
}
