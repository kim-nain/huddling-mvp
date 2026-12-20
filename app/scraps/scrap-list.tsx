import { createClient } from "@/lib/supabase/server";
import { LibraryView } from "./library-view";
import type { Actions, Category, Scrap, View } from "./types";

const COLUMNS =
  "id, url, title, thumbnail_url, site_name, memo, is_seen, created_at, category_id";

// Supabase가 한 번에 주는 개수. 더 있으면 나눠서 불러온다.
const PAGE = 1000;

// 로그인한 사람의 보관함을 DB에서 불러온다. 남의 것은 DB 권한 규칙(RLS)이 막는다.
// 찾기는 보관함 전체에서 하므로 첫 화면에서도 모두 불러온다.
export async function ScrapList(props: {
  view: View;
  category: Category | null;
  categories: Category[];
  actions: Actions;
}) {
  const supabase = await createClient();
  const scraps: Scrap[] = [];

  for (let from = 0; from === scraps.length; from += PAGE) {
    const { data, error } = await supabase
      .from("scraps")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      // 같은 시각에 저장된 것이 나눠 부를 때 빠지거나 겹치지 않게 순서를 정해 둔다.
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("스크랩 불러오기 실패:", error.message);
      return (
        <p role="alert" className="mt-8 font-semibold">
          스크랩을 불러오지 못했어요. 새로고침해 주세요.
        </p>
      );
    }
    scraps.push(...data);
  }

  return <LibraryView {...props} scraps={scraps} />;
}
