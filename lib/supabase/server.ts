import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(서버 컴포넌트, 서버 액션, route handler)에서 Supabase에 접속할 때 쓴다.
// 주소와 공개 키는 .env.local(내 컴퓨터)과 Vercel 환경변수에서만 읽는다.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 서버 컴포넌트에서는 쿠키를 바꿀 수 없다.
            // 로그인 상태 새로 고침은 proxy.ts가 맡으므로 여기서는 무시해도 된다.
          }
        },
      },
    },
  );
}
