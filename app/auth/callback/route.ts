import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 구글에서 계정을 고르면 이 주소로 돌아온다. 화면은 없다.
// 주소에 붙어 온 code 를 로그인 상태(쿠키)로 바꾸고 첫 화면(/)으로 보낸다.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    console.error("로그인 처리 실패:", error.message);
  }

  return NextResponse.redirect(new URL("/?error=login", request.url));
}
