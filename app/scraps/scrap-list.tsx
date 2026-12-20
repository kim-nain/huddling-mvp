import { createClient } from "@/lib/supabase/server";
import { Thumbnail } from "./thumbnail";
import { TitleEditor } from "./title-editor";

// 내 스크랩을 최근 저장 순으로 보여 준다. 남의 것은 DB 권한 규칙(RLS)이 막는다.
export async function ScrapList() {
  const supabase = await createClient();
  const { data: scraps, error } = await supabase
    .from("scraps")
    .select("id, url, title, thumbnail_url, site_name, memo, is_seen")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("스크랩 불러오기 실패:", error.message);
    return (
      <p className="mt-4 text-sm text-red-600">
        스크랩을 불러오지 못했어요. 새로고침해 주세요.
      </p>
    );
  }

  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      {scraps.map((scrap) => {
        const site =
          scrap.site_name ?? new URL(scrap.url).hostname.replace(/^www\./, "");
        return (
          <li key={scrap.id} className="rounded border p-3 text-sm">
            <Thumbnail src={scrap.thumbnail_url} />
            {!scrap.is_seen && <p className="mt-2 text-xs font-bold">안 봄</p>}
            <TitleEditor id={scrap.id} title={scrap.title ?? site} />
            <p className="mt-1 truncate text-xs text-gray-500">{site}</p>
            {scrap.memo && <p className="mt-2 break-words">{scrap.memo}</p>}
          </li>
        );
      })}
    </ul>
  );
}
