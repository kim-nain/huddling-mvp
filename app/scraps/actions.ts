"use server";

import { refresh } from "next/cache";
import { fetchPreview, type Preview } from "@/lib/fetch-preview";
import {
  categoryProblem,
  memoProblem,
  readSaveForm,
  titleProblem,
} from "@/lib/scrap-input";
import { createClient } from "@/lib/supabase/server";
import type { Category, SaveResult, Scrap, ScrapEdit } from "./types";

const LOGIN = "로그인한 뒤 할 수 있어요";
const RETRY = "다시 시도해 주세요";
const SAME_NAME = "이미 있는 이름이에요";

// DB가 개수 제한에 걸렸다고 알려 주는 번호 (supabase/migrations/20261220_limits.sql)
const LIMIT = "JJ001";
const FULL = "보관함이 가득 찼어요 (5,000개). 안 보는 것을 지워 주세요";

// 로그인한 사람의 DB 연결. 로그인하지 않았으면 null.
// 남의 것을 건드리는 일은 DB 권한 규칙(RLS)이 한 번 더 막는다.
async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? supabase : null;
}

// "저장" 버튼: 붙여 넣은 글에서 첫 번째 주소를 꺼내 내 보관함에 넣는다.
export async function saveScrap(formData: FormData): Promise<SaveResult> {
  const supabase = await signedIn();
  if (!supabase) return { saved: false, message: LOGIN };

  const { url, problem, savedMessage } = readSaveForm(formData);
  if (problem) return { saved: false, message: problem };

  // 못 가져와도 저장은 한다. 그때는 제목과 썸네일이 비어 있다.
  const preview = await fetchPreview(url);

  // 주인(user_id)은 DB가 로그인한 사람으로 자동으로 채운다.
  const { data: scrap, error } = await supabase
    .from("scraps")
    .insert({
      url,
      title: preview.title,
      thumbnail_url: preview.thumbnailUrl,
      site_name: preview.siteName,
    })
    .select(
      "id, url, title, thumbnail_url, site_name, memo, is_seen, created_at, category_id",
    )
    .single();

  if (error?.code === "23505") {
    return { saved: false, message: "이미 저장한 링크예요" };
  }
  if (error?.code === LIMIT) return { saved: false, message: FULL };
  if (error) {
    console.error("스크랩 저장 실패:", error.message);
    return { saved: false, message: `저장하지 못했어요. ${RETRY}` };
  }

  refresh();
  return { saved: true, message: savedMessage, scrap };
}

// 저장 팝업과 "고치기": 제목, 메모, 카테고리를 한 번에 바꾼다.
export async function updateScrap(
  id: string,
  edit: ScrapEdit,
): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

  const title = String(edit.title).trim();
  const memo = String(edit.memo).trim();
  const problem = titleProblem(title) ?? memoProblem(memo);
  if (problem) return problem;

  const { data, error } = await supabase
    .from("scraps")
    .update({ title, memo: memo || null, category_id: edit.category_id })
    .eq("id", id)
    .select("id");
  if (error || data.length === 0) {
    console.error("스크랩 고치기 실패:", error?.message ?? "스크랩 없음");
    return `고치지 못했어요. ${RETRY}`;
  }

  refresh();
  return null;
}

// 카드를 열거나 배지를 누르면 봄/안 봄을 바꾼다.
export async function setSeen(
  id: string,
  seen: boolean,
): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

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

// "지우기": 스크랩 하나를 지운다. 되돌리기는 restoreScrap이 한다.
export async function removeScrap(id: string): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

  const { error } = await supabase.from("scraps").delete().eq("id", id);
  if (error) {
    console.error("스크랩 지우기 실패:", error.message);
    return `지우지 못했어요. ${RETRY}`;
  }

  // 다른 기기에서 이미 지운 카드여도 목록을 새로 불러와 화면에서 없앤다.
  refresh();
  return null;
}

// "되돌리기": 방금 지운 스크랩을 저장했던 때와 봄 표시 그대로 다시 넣는다.
export async function restoreScrap(scrap: Scrap): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

  const { error } = await supabase.rpc("import_scraps", { items: [scrap] });
  if (error?.code === LIMIT) return FULL;
  if (error) {
    console.error("스크랩 되돌리기 실패:", error.message);
    return `되돌리지 못했어요. ${RETRY}`;
  }

  refresh();
  return null;
}

export async function createCategory(
  text: string,
): Promise<{ category: Category } | { problem: string }> {
  const supabase = await signedIn();
  if (!supabase) return { problem: LOGIN };

  const name = String(text).trim();
  const problem = categoryProblem(name);
  if (problem) return { problem };

  const { data: category, error } = await supabase
    .from("categories")
    .insert({ name })
    .select("id, name")
    .single();
  if (error?.code === "23505") return { problem: SAME_NAME };
  if (error?.code === LIMIT) {
    return { problem: "카테고리는 200개까지 만들 수 있어요" };
  }
  if (error) {
    console.error("카테고리 만들기 실패:", error.message);
    return { problem: `만들지 못했어요. ${RETRY}` };
  }

  refresh();
  return { category };
}

export async function renameCategory(
  id: string,
  text: string,
): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

  const name = String(text).trim();
  const problem = categoryProblem(name);
  if (problem) return problem;

  const { data, error } = await supabase
    .from("categories")
    .update({ name })
    .eq("id", id)
    .select("id");
  if (error?.code === "23505") return SAME_NAME;
  if (error || data.length === 0) {
    console.error("카테고리 고치기 실패:", error?.message ?? "카테고리 없음");
    return `고치지 못했어요. ${RETRY}`;
  }

  refresh();
  return null;
}

// 카테고리만 지운다. 안에 있던 스크랩은 DB가 카테고리 칸만 비우고 남긴다.
export async function removeCategory(id: string): Promise<string | null> {
  const supabase = await signedIn();
  if (!supabase) return LOGIN;

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    console.error("카테고리 지우기 실패:", error.message);
    return `지우지 못했어요. ${RETRY}`;
  }

  refresh();
  return null;
}

// 로그인 전 체험용: 제목과 썸네일만 가져와 돌려준다. DB에는 넣지 않는다.
export async function getPreview(link: string): Promise<Preview | null> {
  if (typeof link !== "string" || !URL.canParse(link)) return null;
  return fetchPreview(link);
}

// 로그인 전 브라우저에 있던 스크랩과 카테고리를 내 계정으로 옮긴다.
// 성공했는지 돌려준다.
export async function importScraps(
  items: Scrap[],
  guestCategories: Category[],
): Promise<boolean> {
  const supabase = await signedIn();
  if (!supabase || !Array.isArray(items) || !Array.isArray(guestCategories)) {
    return false;
  }

  // 이름이 같은 카테고리가 계정에 있으면 새로 만들지 않고 그것을 쓴다.
  const names = new Map(
    guestCategories
      .map((c) => [c.id, String(c.name).trim()] as const)
      .filter(([, name]) => !categoryProblem(name)),
  );
  const ids = new Map<string, string>();
  if (names.size > 0) {
    const rows = [...new Set(names.values())].map((name) => ({ name }));
    const made = await supabase
      .from("categories")
      .upsert(rows, { onConflict: "user_id,name", ignoreDuplicates: true });
    const mine = await supabase.from("categories").select("id, name");
    const failure = made.error ?? mine.error;
    if (failure) {
      console.error("카테고리 옮기기 실패:", failure.message);
      return false;
    }
    mine.data?.forEach((c) => ids.set(c.name, c.id));
  }

  if (items.length > 0) {
    const { error } = await supabase.rpc("import_scraps", {
      items: items.map((item) => ({
        ...item,
        category_id: ids.get(names.get(item.category_id ?? "") ?? "") ?? null,
      })),
    });
    if (error) {
      console.error("스크랩 옮기기 실패:", error.message);
      return false;
    }
  }

  refresh();
  return true;
}
