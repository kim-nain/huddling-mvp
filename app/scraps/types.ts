export type Scrap = {
  id: string;
  url: string;
  title: string | null;
  thumbnail_url: string | null;
  site_name: string | null;
  memo: string | null;
  is_seen: boolean;
  created_at: string;
  // 예전에 브라우저에 저장한 스크랩에는 이 칸이 없을 수 있다.
  category_id?: string | null;
};

export type Category = { id: string; name: string };

// 보여 주는 화면: 첫 화면, 안 본 것만, 모두
export type View = "home" | "unseen" | "all";

export type SaveResult = {
  saved: boolean;
  message: string;
  // 로그인 전 개수가 다 차서 저장하지 못했다. 로그인을 안내하는 창을 띄운다.
  needsLogin?: boolean;
  // 방금 저장한 것. 저장 팝업에서 제목, 메모, 카테고리를 고칠 때 쓴다.
  scrap?: Scrap;
};

export type ScrapEdit = {
  title: string;
  memo: string;
  category_id: string | null;
};

// 보관함에서 할 수 있는 일. 로그인 전에는 브라우저에, 로그인 후에는 DB에 저장한다.
// 못 하면 화면에 보여 줄 이유를 돌려준다.
export type Actions = {
  setSeen: (id: string, seen: boolean) => Promise<string | null>;
  updateScrap: (id: string, edit: ScrapEdit) => Promise<string | null>;
  removeScrap: (id: string) => Promise<string | null>;
  restoreScrap: (scrap: Scrap) => Promise<string | null>;
  createCategory: (
    name: string,
  ) => Promise<{ category: Category } | { problem: string }>;
  renameCategory: (id: string, name: string) => Promise<string | null>;
  removeCategory: (id: string) => Promise<string | null>;
};
