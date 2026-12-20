export type Scrap = {
  id: string;
  url: string;
  title: string | null;
  thumbnail_url: string | null;
  site_name: string | null;
  memo: string | null;
  is_seen: boolean;
};

export type SaveResult = { saved: boolean; message: string };

// 카드에서 할 수 있는 일. 로그인 전에는 브라우저에, 로그인 후에는 DB에 저장한다.
// 못 하면 화면에 보여 줄 이유를 돌려준다.
export type CardActions = {
  setSeen: (id: string, seen: boolean) => Promise<string | null>;
  updateTitle: (id: string, title: string) => Promise<string | null>;
  updateMemo: (id: string, memo: string) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
};
