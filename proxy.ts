import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 페이지를 열기 전에 먼저 거치는 관문.
// 로그인 상태(쿠키)를 확인하고, 시간이 지난 로그인 정보를 새로 고쳐 둔다.
// 줍줍은 로그인 전에도 쓸 수 있어서(decisions 1-2번) 로그인 화면으로 보내지는 않는다.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 이 호출이 로그인 정보를 확인하고, 필요하면 새로 고친 쿠키를 response에 담는다.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  // 그림 파일, favicon 같은 정적 파일과 구글에서 돌아오는 주소는 건너뛴다.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|auth/callback|auth/google|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
