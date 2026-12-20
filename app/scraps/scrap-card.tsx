"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setSeen } from "./actions";
import { Thumbnail } from "./thumbnail";
import { TitleEditor } from "./title-editor";

type Scrap = {
  id: string;
  url: string;
  title: string;
  site: string;
  thumbnailUrl: string | null;
  memo: string | null;
  isSeen: boolean;
};

export function ScrapCard({ scrap }: { scrap: Scrap }) {
  // 누르면 바로 화면을 바꾸고, 저장에 실패하면 원래대로 돌아간다.
  const [seen, showSeen] = useOptimistic(scrap.isSeen);
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function changeSeen(next: boolean) {
    startTransition(async () => {
      showSeen(next);
      setMessage(await setSeen(scrap.id, next));
    });
  }

  return (
    // 제목 링크가 카드 전체를 덮는다. 버튼은 그 위(z-10)에 있어 따로 눌린다.
    <li className="relative rounded border p-3 text-sm">
      <Thumbnail src={scrap.thumbnailUrl} />
      <button
        aria-label={seen ? "봄, 안 봄으로 바꾸기" : "안 봄, 봄으로 바꾸기"}
        onClick={() => changeSeen(!seen)}
        className={`relative z-10 mt-2 rounded border px-2 py-1 text-xs ${
          seen ? "text-gray-500" : "font-bold"
        }`}
      >
        {seen ? "봄" : "안 봄"}
      </button>
      <TitleEditor
        id={scrap.id}
        title={scrap.title}
        url={scrap.url}
        onOpen={() => {
          if (!seen) changeSeen(true);
        }}
      />
      <p className="mt-1 truncate text-xs text-gray-500">{scrap.site}</p>
      {scrap.memo && <p className="mt-2 break-words">{scrap.memo}</p>}
      {message && <p className="mt-2 text-xs text-red-600">{message}</p>}
    </li>
  );
}
