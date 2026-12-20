import { memoProblem, readSaveForm, titleProblem } from "@/lib/scrap-input";
import { getPreview } from "./actions";
import type { CardActions, SaveResult, Scrap } from "./types";

// 로그인 전 스크랩은 이 브라우저에만 저장한다 (decisions 1-2번).
export type GuestScrap = Scrap & { created_at: string };

const KEY = "jupjup:scraps";
const FAILED = "이 브라우저에 저장하지 못했어요. 다시 시도해 주세요";
const EMPTY: GuestScrap[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; scraps: GuestScrap[] } = {
  raw: null,
  scraps: EMPTY,
};

// 같은 내용이면 같은 배열을 돌려줘야 화면이 쓸데없이 다시 그려지지 않는다.
export function readGuestScraps(): GuestScrap[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // 브라우저가 저장소를 막아 둔 경우. 빈 보관함으로 보여 준다.
  }
  if (raw !== cache.raw) cache = { raw, scraps: parse(raw) };
  return cache.scraps;
}

function parse(raw: string | null): GuestScrap[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value)
      ? value.filter((s) => s?.id && /^https?:\/\//i.test(s.url))
      : EMPTY;
  } catch {
    return EMPTY;
  }
}

// 바꾸기 직전에 다시 읽어서, 다른 탭에서 저장한 것을 덮어쓰지 않는다.
function change(edit: (scraps: GuestScrap[]) => GuestScrap[]): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify(edit(readGuestScraps())));
  } catch {
    return FAILED;
  }
  listeners.forEach((listener) => listener());
  return null;
}

export function subscribeGuestScraps(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function removeGuestScraps(ids: string[]) {
  return change((scraps) => scraps.filter((s) => !ids.includes(s.id)));
}

function patch(id: string, next: Partial<Scrap>) {
  return change((scraps) =>
    scraps.map((s) => (s.id === id ? { ...s, ...next } : s)),
  );
}

export async function saveGuestScrap(formData: FormData): Promise<SaveResult> {
  const { url, memo, problem, savedMessage } = readSaveForm(formData);
  if (problem) return { saved: false, message: problem };

  const isSaved = () => readGuestScraps().some((s) => s.url === url);
  const duplicate = { saved: false, message: "이미 저장한 링크예요" };
  if (isSaved()) return duplicate;

  // 다른 사이트 정보는 브라우저에서 못 가져와서 서버에 부탁한다. 안 되면 비워 둔다.
  const preview = await getPreview(url).catch(() => null);
  if (isSaved()) return duplicate;

  const failure = change((scraps) => [
    {
      id: crypto.randomUUID(),
      url,
      title: preview?.title ?? null,
      thumbnail_url: preview?.thumbnailUrl ?? null,
      site_name: preview?.siteName ?? null,
      memo,
      is_seen: false,
      created_at: new Date().toISOString(),
    },
    ...scraps,
  ]);
  return failure
    ? { saved: false, message: failure }
    : { saved: true, message: savedMessage };
}

export const guestActions: CardActions = {
  setSeen: async (id, seen) => patch(id, { is_seen: seen }),
  updateTitle: async (id, title) => {
    const next = title.trim();
    return titleProblem(next) ?? patch(id, { title: next });
  },
  updateMemo: async (id, memo) => {
    const next = memo.trim();
    return memoProblem(next) ?? patch(id, { memo: next || null });
  },
  remove: async (id) => removeGuestScraps([id]),
};
