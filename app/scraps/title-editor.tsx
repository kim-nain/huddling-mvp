"use client";

import { useState, useTransition } from "react";
import { updateTitle } from "./actions";

export function TitleEditor({
  id,
  title,
  url,
  onOpen,
}: {
  id: string;
  title: string;
  url: string;
  onOpen: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!editing) {
    return (
      <div className="mt-1">
        <p className="line-clamp-2 break-words font-medium">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpen}
            // 마우스 가운데 버튼으로 열어도 '봄'이 되게 한다.
            onAuxClick={(e) => {
              if (e.button === 1) onOpen();
            }}
            className="after:absolute after:inset-0"
          >
            {title}
          </a>
        </p>
        <button
          onClick={() => {
            setDraft(title);
            setMessage(null);
            setEditing(true);
          }}
          className="relative z-10 mt-1 text-xs underline"
        >
          제목 고치기
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const problem = await updateTitle(id, draft);
          setMessage(problem);
          if (!problem) setEditing(false);
        });
      }}
      className="mt-1 flex flex-col gap-1"
    >
      <input
        autoFocus
        aria-label="제목"
        maxLength={300}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        disabled={pending}
        className="w-full rounded border p-1"
      />
      <div className="flex gap-3 text-xs">
        <button disabled={pending} className="underline">
          {pending ? "저장 중…" : "저장"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setEditing(false)}
          className="underline"
        >
          취소
        </button>
      </div>
      {message && <p className="text-xs text-red-600">{message}</p>}
    </form>
  );
}
