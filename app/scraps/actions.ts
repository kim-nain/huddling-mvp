"use server";

import { refresh } from "next/cache";
import { extractLinks } from "@/lib/extract-links";
import { fetchPreview } from "@/lib/fetch-preview";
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

  // 못 가져와도 저장은 한다. 그때는 제목과 썸네일이 비어 있다.
  const preview = await fetchPreview(links[0]);

  // 주인(user_id)은 DB가 로그인한 사람으로 자동으로 채운다.
  const { error } = await supabase.from("scraps").insert({
    url: links[0],
    memo: memo || null,
    title: preview.title,
    thumbnail_url: preview.thumbnailUrl,
    site_name: preview.siteName,
  });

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

// "제목 고치기": 제목 한 칸만 바꾼다. 못 바꾸면 이유를 돌려준다.
export async function updateTitle(
  id: string,
  title: string,
): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "로그인한 뒤 고칠 수 있어요";

  const next = String(title).trim();
  if (!next) return "제목을 적어 주세요";
  if (next.length > 300) return "제목은 300자까지 쓸 수 있어요";

  const { data, error } = await supabase
    .from("scraps")
    .update({ title: next })
    .eq("id", id)
    .select("id");
  if (error || data.length === 0) {
    console.error("제목 고치기 실패:", error?.message ?? "스크랩 없음");
    return "고치지 못했어요. 다시 시도해 주세요";
  }

  refresh();
  return null;
}

// 카드를 열거나 표시를 누르면 봄/안 봄을 바꾼다. 못 바꾸면 이유를 돌려준다.
export async function setSeen(
  id: string,
  seen: boolean,
): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "로그인한 뒤 바꿀 수 있어요";

  const { data, error } = await supabase
    .from("scraps")
    .update({ is_seen: seen === true })
    .eq("id", id)
    .select("id");
  if (error || data.length === 0) {
    console.error("봄 표시 바꾸기 실패:", error?.message ?? "스크랩 없음");
    return "'봄' 표시를 바꾸지 못했어요";
  }

  refresh();
  return null;
}

// "지우기": 스크랩 하나를 지운다. 되살릴 수 없다. 못 지우면 이유를 돌려준다.
export async function deleteScrap(id: string): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "로그인한 뒤 지울 수 있어요";

  const { error } = await supabase.from("scraps").delete().eq("id", id);
  if (error) {
    console.error("스크랩 지우기 실패:", error.message);
    return "지우지 못했어요. 다시 시도해 주세요";
  }

  // 다른 기기에서 이미 지운 카드여도 목록을 새로 불러와 화면에서 없앤다.
  refresh();
  return null;
}

// "메모 고치기": 메모 한 칸만 바꾼다. 비워서 저장하면 메모가 없어진다.
export async function updateMemo(
  id: string,
  memo: string,
): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "로그인한 뒤 고칠 수 있어요";

  const next = String(memo).trim();
  if (next.length > 100) return "메모는 100자까지 쓸 수 있어요";

  const { data, error } = await supabase
    .from("scraps")
    .update({ memo: next || null })
    .eq("id", id)
    .select("id");
  if (error || data.length === 0) {
    console.error("메모 고치기 실패:", error?.message ?? "스크랩 없음");
    return "고치지 못했어요. 다시 시도해 주세요";
  }

  refresh();
  return null;
}
