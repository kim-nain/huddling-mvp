"use server";

import { refresh } from "next/cache";
import { extractLinks } from "@/lib/extract-links";
import { createClient } from "@/lib/supabase/server";

export type SaveResult = { saved: boolean; message: string };

// "저장" 버튼: 붙여 넣은 글에서 첫 번째 주소를 꺼내 내 보관함에 넣는다.
export async function saveScrap(formData: FormData): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { saved: false, message: "로그인한 뒤 저장할 수 있어요" };

  const links = extractLinks(String(formData.get("link") ?? ""));
  if (links.length === 0) {
    return { saved: false, message: "링크 주소를 붙여 넣어 주세요" };
  }

  const memo = String(formData.get("memo") ?? "").trim();
  if (memo.length > 100) {
    return { saved: false, message: "메모는 100자까지 쓸 수 있어요" };
  }

  // 주인(user_id)은 DB가 로그인한 사람으로 자동으로 채운다.
  const { error } = await supabase
    .from("scraps")
    .insert({ url: links[0], memo: memo || null });

  if (error?.code === "23505") {
    return { saved: false, message: "이미 저장한 링크예요" };
  }
  if (error) {
    console.error("스크랩 저장 실패:", error.message);
    return { saved: false, message: "저장하지 못했어요. 다시 시도해 주세요" };
  }

  refresh();
  return {
    saved: true,
    message:
      links.length > 1 ? "링크가 여러 개라 첫 번째만 저장했어요" : "저장했어요",
  };
}
