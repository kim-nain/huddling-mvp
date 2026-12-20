import { createClient } from "@/lib/supabase/server";
import { deleteScrap, setSeen, updateMemo, updateTitle } from "./actions";
import { LibraryView } from "./library-view";

// 로그인한 사람의 보관함을 DB에서 불러온다. 남의 것은 DB 권한 규칙(RLS)이 막는다.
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

  return (
    <LibraryView
      scraps={scraps}
      unseenCount={unseenResult.count ?? 0}
      isEmpty={allResult.count === 0}
      unseenOnly={unseenOnly}
      actions={{ setSeen, updateTitle, updateMemo, remove: deleteScrap }}
    />
  );
}
