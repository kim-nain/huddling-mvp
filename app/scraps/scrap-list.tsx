import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ExampleCards } from "./example-cards";
import { ScrapCard } from "./scrap-card";

// 안 본 개수, 필터, 카드 목록을 보여 준다. 남의 것은 DB 권한 규칙(RLS)이 막는다.
export async function ScrapList({ unseenOnly }: { unseenOnly: boolean }) {
  const supabase = await createClient();

  let list = supabase
    .from("scraps")
    .select("id, url, title, thumbnail_url, site_name, memo, is_seen")
    .order("created_at", { ascending: false });
  if (unseenOnly) list = list.eq("is_seen", false);

  // 안 본 개수는 필터와 상관없이 보관함 전체에서 센다 (decisions 8번).
  const unseen = supabase
    .from("scraps")
    .select("id", { count: "exact", head: true })
    .eq("is_seen", false);

  // 필터를 켜서 안 보이는 것인지, 보관함이 정말 빈 것인지 구분한다.
  const all = supabase
    .from("scraps")
    .select("id", { count: "exact", head: true });

  const [{ data: scraps, error }, unseenResult, allResult] = await Promise.all([
    list,
    unseen,
    all,
  ]);

  const failure = error ?? unseenResult.error ?? allResult.error;
  if (failure || !scraps) {
    console.error("스크랩 불러오기 실패:", failure?.message);
    return (
      <p className="mt-4 text-sm text-red-600">
        스크랩을 불러오지 못했어요. 새로고침해 주세요.
      </p>
    );
  }

  const isEmpty = allResult.count === 0;

  return (
    <>
      <h2 className="mt-4 text-xl font-bold">안 본 스크랩 {unseenResult.count ?? 0}개</h2>
      <nav aria-label="보기" className="mt-2 flex gap-2 text-sm">
        <FilterLink href="/" active={!unseenOnly}>
          전체
        </FilterLink>
        <FilterLink href="/?filter=unseen" active={unseenOnly}>
          안 본 것
        </FilterLink>
      </nav>
      {isEmpty && <ExampleCards />}
      {!isEmpty && unseenOnly && scraps.length === 0 && (
        <p className="mt-4">다 봤어요!</p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {scraps.map((scrap) => {
          const site =
            scrap.site_name ?? new URL(scrap.url).hostname.replace(/^www\./, "");
          return (
            <ScrapCard
              key={scrap.id}
              scrap={{
                id: scrap.id,
                url: scrap.url,
                title: scrap.title ?? site,
                site,
                thumbnailUrl: scrap.thumbnail_url,
                memo: scrap.memo,
                isSeen: scrap.is_seen,
              }}
            />
          );
        })}
      </ul>
    </>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded border px-3 py-1 ${active ? "bg-black text-white" : ""}`}
    >
      {children}
    </Link>
  );
}
