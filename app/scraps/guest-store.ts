import {
  GUEST_LIMIT,
  categoryProblem,
  memoProblem,
  readSaveForm,
  titleProblem,
} from "@/lib/scrap-input";
import { getPreview } from "./actions";
import type { Actions, Category, SaveResult, Scrap } from "./types";

// 로그인 전 스크랩과 카테고리는 이 브라우저에만 저장한다 (decisions 1-2번).
const FAILED = "이 브라우저에 저장하지 못했어요. 다시 시도해 주세요";
const DUPLICATE = "이미 저장한 링크예요";
const FULL = `${GUEST_LIMIT}개까지예요. 로그인하면 더 모을 수 있어요`;
const SAME_NAME = "이미 있는 이름이에요";

export const guestScraps = browserList<Scrap>(
  "jupjup:scraps",
  (s) => Boolean(s?.id) && /^https?:\/\//i.test(s.url),
);
export const guestCategories = browserList<Category>(
  "jupjup:categories",
  (c) => Boolean(c?.id) && typeof c.name === "string",
);

function browserList<T>(key: string, isValid: (item: T) => boolean) {
  const empty: T[] = [];
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; items: T[] } = { raw: null, items: empty };

  function parse(raw: string | null): T[] {
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      return Array.isArray(value) ? value.filter(isValid) : empty;
    } catch {
      return empty;
    }
  }

  // 같은 내용이면 같은 배열을 돌려줘야 화면이 쓸데없이 다시 그려지지 않는다.
  function read(): T[] {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      // 브라우저가 저장소를 막아 둔 경우. 빈 보관함으로 보여 준다.
    }
    if (raw !== cache.raw) cache = { raw, items: parse(raw) };
    return cache.items;
  }

  return {
    read,
    // 바꾸기 직전에 다시 읽어서, 다른 탭에서 저장한 것을 덮어쓰지 않는다.
    change(edit: (items: T[]) => T[]): string | null {
      try {
        localStorage.setItem(key, JSON.stringify(edit(read())));
      } catch {
        return FAILED;
      }
      listeners.forEach((listener) => listener());
      return null;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
  };
}

function patch(id: string, next: Partial<Scrap>) {
  return guestScraps.change((scraps) =>
    scraps.map((s) => (s.id === id ? { ...s, ...next } : s)),
  );
}

// 이미 있는 링크이거나 개수가 다 찼으면 저장하지 않는다.
// 전에 더 많이 저장해 둔 것과 되돌리기는 막지 않는다.
function refusal(url: string): SaveResult | null {
  if (hasLink(url)) return { saved: false, message: DUPLICATE };
  return guestScraps.read().length >= GUEST_LIMIT
    ? { saved: false, message: FULL, needsLogin: true }
    : null;
}

const hasLink = (url: string) => guestScraps.read().some((s) => s.url === url);

export async function saveGuestScrap(formData: FormData): Promise<SaveResult> {
  const { url, problem, savedMessage } = readSaveForm(formData);
  if (problem) return { saved: false, message: problem };
  const before = refusal(url);
  if (before) return before;

  // 다른 사이트 정보는 브라우저에서 못 가져와서 서버에 부탁한다. 안 되면 비워 둔다.
  const preview = await getPreview(url).catch(() => null);
  // 기다리는 동안 다른 탭에서 저장했을 수 있어서 한 번 더 본다.
  const after = refusal(url);
  if (after) return after;

  const scrap: Scrap = {
    id: crypto.randomUUID(),
    url,
    title: preview?.title ?? null,
    thumbnail_url: preview?.thumbnailUrl ?? null,
    site_name: preview?.siteName ?? null,
    memo: null,
    is_seen: false,
    created_at: new Date().toISOString(),
    category_id: null,
  };
  const failure = guestScraps.change((scraps) => [scrap, ...scraps]);
  return failure
    ? { saved: false, message: failure }
    : { saved: true, message: savedMessage, scrap };
}

export const guestActions: Actions = {
  setSeen: async (id, seen) => patch(id, { is_seen: seen }),
  updateScrap: async (id, edit) => {
    const title = edit.title.trim();
    const memo = edit.memo.trim();
    return (
      titleProblem(title) ??
      memoProblem(memo) ??
      patch(id, { title, memo: memo || null, category_id: edit.category_id })
    );
  },
  removeScrap: async (id) =>
    guestScraps.change((scraps) => scraps.filter((s) => s.id !== id)),
  restoreScrap: async (scrap) => {
    if (hasLink(scrap.url)) return DUPLICATE;
    // 저장한 때를 보고 원래 자리에 넣는다.
    return guestScraps.change((scraps) =>
      [...scraps, scrap].sort((a, b) =>
        b.created_at.localeCompare(a.created_at),
      ),
    );
  },
  createCategory: async (text) => {
    const name = text.trim();
    const problem = categoryProblem(name);
    if (problem) return { problem };
    if (guestCategories.read().some((c) => c.name === name)) {
      return { problem: SAME_NAME };
    }
    const category = { id: crypto.randomUUID(), name };
    const failure = guestCategories.change((list) => [...list, category]);
    return failure ? { problem: failure } : { category };
  },
  renameCategory: async (id, text) => {
    const name = text.trim();
    const problem = categoryProblem(name);
    if (problem) return problem;
    if (guestCategories.read().some((c) => c.name === name && c.id !== id)) {
      return SAME_NAME;
    }
    return guestCategories.change((list) =>
      list.map((c) => (c.id === id ? { ...c, name } : c)),
    );
  },
  // 카테고리만 없애고, 안에 있던 스크랩은 남긴다.
  removeCategory: async (id) =>
    guestScraps.change((scraps) =>
      scraps.map((s) =>
        s.category_id === id ? { ...s, category_id: null } : s,
      ),
    ) ?? guestCategories.change((list) => list.filter((c) => c.id !== id)),
};
