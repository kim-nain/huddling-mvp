"use client";

import { useActionState, useState } from "react";
import type { SaveResult } from "./types";

export function SaveForm({
  save,
}: {
  save: (formData: FormData) => Promise<SaveResult>;
}) {
  const [link, setLink] = useState("");
  const [memo, setMemo] = useState("");
  const [result, action, pending] = useActionState(
    async (_prev: SaveResult | null, formData: FormData) => {
      const next = await save(formData);
      // 저장하지 못했으면 쓴 내용을 그대로 남겨 둔다.
      if (next.saved) {
        setLink("");
        setMemo("");
      }
      return next;
    },
    null,
  );

  return (
    <form action={action} className="mt-4 flex flex-col gap-2">
      <textarea
        name="link"
        aria-label="링크"
        placeholder="링크를 붙여 넣어 보세요"
        rows={2}
        value={link}
        onChange={(e) => setLink(e.target.value)}
        readOnly={pending}
        className="rounded border p-2"
      />
      <input
        name="memo"
        aria-label="메모"
        placeholder="메모 (선택, 100자까지)"
        maxLength={100}
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        readOnly={pending}
        className="rounded border p-2"
      />
      <button
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {pending ? "저장 중…" : "저장"}
      </button>
      <p role="status" className="min-h-5 text-sm">
        {!pending && result?.message}
      </p>
    </form>
  );
}
