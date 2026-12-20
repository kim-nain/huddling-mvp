"use client";

import { useOptimistic, useState, useTransition } from "react";
import { InlineEditor } from "./inline-editor";
import { Thumbnail } from "./thumbnail";
import type { CardActions, Scrap } from "./types";

export function ScrapCard({
  scrap,
  actions,
}: {
  scrap: Scrap;
  actions: CardActions;
}) {
  const site =
    scrap.site_name ?? new URL(scrap.url).hostname.replace(/^www\./, "");
  const title = scrap.title ?? site;

  // 누르면 바로 화면을 바꾸고, 저장에 실패하면 원래대로 돌아간다.
  const [seen, showSeen] = useOptimistic(scrap.is_seen);
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [deleting, startDeleting] = useTransition();

  function changeSeen(next: boolean) {
    startTransition(async () => {
      showSeen(next);
      setMessage(await actions.setSeen(scrap.id, next));
    });
  }

  function open() {
    if (!seen) changeSeen(true);
  }

  function remove() {
    if (!window.confirm("지울까요? 되살릴 수 없어요")) return;
    startDeleting(async () => {
      setMessage(await actions.remove(scrap.id));
    });
  }

  return (
    // 제목 링크가 카드 전체를 덮는다. 버튼은 그 위(z-10)에 있어 따로 눌린다.
    <li className="relative rounded border p-3 text-sm">
      <Thumbnail src={scrap.thumbnail_url} />
      <button
        aria-label={seen ? "봄, 안 봄으로 바꾸기" : "안 봄, 봄으로 바꾸기"}
        onClick={() => changeSeen(!seen)}
        className={`relative z-10 mt-2 rounded border px-2 py-1 text-xs ${
          seen ? "text-gray-500" : "font-bold"
        }`}
      >
        {seen ? "봄" : "안 봄"}
      </button>
      <InlineEditor
        label="제목"
        buttonText="제목 고치기"
        value={title}
        maxLength={300}
        onSave={(next) => actions.updateTitle(scrap.id, next)}
      >
        <p className="line-clamp-2 break-words font-medium">
          <a
            href={scrap.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={open}
            // 마우스 가운데 버튼으로 열어도 '봄'이 되게 한다.
            onAuxClick={(e) => {
              if (e.button === 1) open();
            }}
            className="after:absolute after:inset-0"
          >
            {title}
          </a>
        </p>
      </InlineEditor>
      <p className="mt-1 truncate text-xs text-gray-500">{site}</p>
      <InlineEditor
        label="메모"
        buttonText={scrap.memo ? "메모 고치기" : "메모 쓰기"}
        value={scrap.memo ?? ""}
        maxLength={100}
        onSave={(next) => actions.updateMemo(scrap.id, next)}
      >
        {scrap.memo && <p className="break-words">{scrap.memo}</p>}
      </InlineEditor>
      <button
        disabled={deleting}
        onClick={remove}
        className="relative z-10 mt-2 text-xs underline disabled:opacity-50"
      >
        {deleting ? "지우는 중…" : "지우기"}
      </button>
      {message && <p className="mt-2 text-xs text-red-600">{message}</p>}
    </li>
  );
}
