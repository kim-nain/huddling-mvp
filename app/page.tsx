import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signInWithGoogle, signOut } from "./auth/actions";
import { saveScrap } from "./scraps/actions";
import { GuestLibrary } from "./scraps/guest-library";
import { MoveGuestScraps } from "./scraps/move-guest-scraps";
import { SaveForm } from "./scraps/save-form";
import { ScrapList } from "./scraps/scrap-list";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-4">
      <h1 className="text-2xl font-bold">줍줍</h1>

      {/* 로그인 상태는 요청마다 쿠키를 읽어야 해서 Suspense 안에서 따로 불러온다. */}
      <Suspense fallback={<p className="mt-4 text-sm text-gray-500">불러오는 중…</p>}>
        <Library searchParams={searchParams} />
      </Suspense>

      <footer className="mt-10 text-sm">
        <Link href="/privacy" className="underline">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}

async function Library({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  // 로그인 확인은 현재 시각을 쓰므로, 미리 그려 두지 않고 요청이 올 때 실행한다.
  await connection();
  const { error, filter } = await searchParams;
  const unseenOnly = filter === "unseen";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <section className="mt-4 rounded border p-4">
        {error === "login" && (
          <p className="mb-3 text-sm text-red-600">
            로그인하지 못했어요. 다시 시도해 주세요.
          </p>
        )}

        {user ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">
              <span className="font-medium">{user.email}</span> 로 로그인했어요
            </p>
            <form action={signOut}>
              <button className="rounded border px-3 py-1 text-sm">로그아웃</button>
            </form>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">로그인하면 휴대폰과 PC에서 같이 볼 수 있어요</p>
            <form action={signInWithGoogle}>
              <button className="rounded bg-black px-3 py-1 text-sm text-white">
                구글로 계속하기
              </button>
            </form>
          </div>
        )}
      </section>

      {user ? (
        <>
          <MoveGuestScraps />
          <SaveForm save={saveScrap} />
          <ScrapList unseenOnly={unseenOnly} />
        </>
      ) : (
        <GuestLibrary unseenOnly={unseenOnly} />
      )}
    </>
  );
}
