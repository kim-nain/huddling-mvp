import { createClient } from "@/lib/supabase/server";

// 내 스크랩을 최근 저장 순으로 보여 준다. 남의 것은 DB 권한 규칙(RLS)이 막는다.
export async function ScrapList() {
  const supabase = await createClient();
  const { data: scraps, error } = await supabase
    .from("scraps")
    .select("id, url, memo, is_seen")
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
      {scraps.map((scrap) => (
        <li key={scrap.id} className="rounded border p-3 text-sm">
          {!scrap.is_seen && <p className="text-xs font-bold">안 봄</p>}
          <p className="mt-1 line-clamp-3 break-all">{scrap.url}</p>
          {scrap.memo && (
            <p className="mt-2 break-words text-gray-500">{scrap.memo}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
