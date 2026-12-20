"use server";

import { refresh } from "next/cache";
import { fetchPreview, type Preview } from "@/lib/fetch-preview";
import { memoProblem, readSaveForm, titleProblem } from "@/lib/scrap-input";
import { createClient } from "@/lib/supabase/server";
import type { GuestScrap } from "./guest-store";
import type { SaveResult } from "./types";

// "저장" 버튼: 붙여 넣은 글에서 첫 번째 주소를 꺼내 내 보관함에 넣는다.
export async function saveScrap(formData: FormData): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { saved: false, message: "로그인한 뒤 저장할 수 있어요" };

  const { url, memo, problem, savedMessage } = readSaveForm(formData);
  if (problem) return { saved: false, message: problem };

  // 못 가져와도 저장은 한다. 그때는 제목과 썸네일이 비어 있다.
  const preview = await fetchPreview(url);

  // 주인(user_id)은 DB가 로그인한 사람으로 자동으로 채운다.
  const { error } = await supabase.from("scraps").insert({
    url,
    memo,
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
  return { saved: true, message: savedMessage };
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
  const problem = titleProblem(next);
  if (problem) return problem;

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
  const problem = memoProblem(next);
  if (problem) return problem;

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

// 로그인 전 체험용: 제목과 썸네일만 가져와 돌려준다. DB에는 넣지 않는다.
export async function getPreview(link: string): Promise<Preview | null> {
  if (typeof link !== "string" || !URL.canParse(link)) return null;
  return fetchPreview(link);
}

// 로그인 전 브라우저에 있던 스크랩을 내 계정으로 옮긴다. 성공했는지 돌려준다.
export async function importScraps(items: GuestScrap[]): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !Array.isArray(items)) return false;

  const { error } = await supabase.rpc("import_scraps", { items });
  if (error) {
    console.error("스크랩 옮기기 실패:", error.message);
    return false;
  }

  refresh();
  return true;
}
