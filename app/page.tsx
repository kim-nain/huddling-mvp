import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signInWithGoogle, signOut } from "./auth/actions";
import { Logo } from "./logo";
import {
  createCategory,
  removeCategory,
  removeScrap,
  renameCategory,
  restoreScrap,
  saveScrap,
  setSeen,
  updateScrap,
} from "./scraps/actions";
import { GuestLibrary, GuestSaveForm } from "./scraps/guest-library";
import { MoveGuestScraps } from "./scraps/move-guest-scraps";
import { SaveForm } from "./scraps/save-form";
import { ScrapList } from "./scraps/scrap-list";
import { Header, SearchProvider } from "./scraps/search";
import type { Actions, View } from "./scraps/types";
import { UndoToast } from "./scraps/undo-toast";

// 로그인한 사람이 쓰는 기능. 로그인 전에는 guestActions를 쓴다.
const ACTIONS: Actions = {
  setSeen,
  updateScrap,
  removeScrap,
  restoreScrap,
  createCategory,
  renameCategory,
  removeCategory,
};

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    // 휴대폰은 아래에 떠 있는 링크 칸에 글이 가리지 않게 아래를 비워 둔다.
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-5 pt-5 pb-28 md:pt-6 md:pb-8">
      {/* 로그인 상태는 요청마다 쿠키를 읽어야 해서 Suspense 안에서 따로 불러온다. */}
      <Suspense
        fallback={
          <>
            <header className="flex min-h-11 items-center">
              <Logo />
            </header>
            <p className="mt-8 text-sub">불러오는 중…</p>
          </>
        }
      >
        <Library searchParams={searchParams} />
      </Suspense>

      {/* 스크랩이 적어도 늘 화면 맨 아래에 붙는다. */}
      <footer className="mt-auto pt-12 text-sm text-sub">
        <Link href="/privacy" className="underline underline-offset-4">
          개인정보처리방침
        </Link>
      </footer>
    </div>
  );
}

async function Library({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  // 로그인 확인은 현재 시각을 쓰므로, 미리 그려 두지 않고 요청이 올 때 실행한다.
  await connection();
  const { error, filter, category: asked } = await searchParams;
  const view: View = filter === "unseen" || filter === "all" ? filter : "home";
  const categoryId = typeof asked === "string" ? asked : undefined;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error: failure } = user
    ? await supabase.from("categories").select("id, name").order("created_at")
    : { data: [], error: null };
  if (failure) console.error("카테고리 불러오기 실패:", failure.message);
  const categories = data ?? [];
  // 지워졌거나 없는 카테고리 주소로 오면 첫 화면을 보여 준다.
  const category = categories.find((c) => c.id === categoryId) ?? null;

  return (
    // 로그인하거나 로그아웃하면 찾던 말을 비운다.
    <SearchProvider key={user?.id ?? "guest"}>
      <Header
        logo={<Logo />}
        saveForm={
          user ? (
            <SaveForm
              save={saveScrap}
              categories={categories}
              categoryId={categoryId}
              actions={ACTIONS}
            />
          ) : (
            <GuestSaveForm categoryId={categoryId} />
          )
        }
        account={
          <form action={user ? signOut : signInWithGoogle}>
            <button className="h-11 rounded-full bg-white px-[18px] text-sm font-semibold md:h-[52px] md:px-5">
              {user ? "로그아웃" : "구글로 계속하기"}
            </button>
          </form>
        }
      />

      <main>
        {error === "login" && (
          <p role="alert" className="mt-6 font-semibold">
            로그인하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
        {user ? (
          <>
            <MoveGuestScraps />
            <ScrapList
              view={view}
              category={category}
              categories={categories}
              actions={ACTIONS}
            />
          </>
        ) : (
          <GuestLibrary view={view} categoryId={categoryId} />
        )}
      </main>
      <UndoToast />
    </SearchProvider>
  );
}
