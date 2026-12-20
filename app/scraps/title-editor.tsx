"use client";

import { useState, useTransition } from "react";
import { updateTitle } from "./actions";

export function TitleEditor({ id, title }: { id: string; title: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!editing) {
    return (
      <div className="mt-1">
        <p className="line-clamp-2 break-words font-medium">{title}</p>
        <button
          onClick={() => {
            setDraft(title);
            setMessage(null);
            setEditing(true);
          }}
          className="mt-1 text-xs underline"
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
