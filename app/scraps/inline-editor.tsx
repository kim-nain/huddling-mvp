"use client";

import { useState, useTransition } from "react";

// 글 아래 "고치기" 버튼을 누르면 그 자리에서 고치는 칸. 제목과 메모가 같이 쓴다.
export function InlineEditor({
  label,
  buttonText,
  value,
  maxLength,
  onSave,
  children,
}: {
  label: string;
  buttonText: string;
  value: string;
  maxLength: number;
  // 저장하지 못하면 이유를 돌려준다.
  onSave: (next: string) => Promise<string | null>;
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!editing) {
    return (
      <div className="mt-1">
        {children}
        <button
          onClick={() => {
            setDraft(value);
            setMessage(null);
            setEditing(true);
          }}
          className="relative z-10 mt-1 text-xs underline"
        >
          {buttonText}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const problem = await onSave(draft);
          setMessage(problem);
          if (!problem) setEditing(false);
        });
      }}
      // 카드 전체를 덮는 링크보다 위에 있어야 칸을 누를 수 있다.
      className="relative z-10 mt-1 flex flex-col gap-1"
    >
      <input
        autoFocus
        aria-label={label}
        maxLength={maxLength}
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
