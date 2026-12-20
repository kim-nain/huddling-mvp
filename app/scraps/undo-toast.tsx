"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { orProblem } from "./try-action";

type Undo = { restore: () => Promise<string | null> };

const SHOW_MS = 8000;
let current: Undo | null = null;
const listeners = new Set<() => void>();

// 지운 카드는 화면에서 사라지므로, 되돌리기 안내는 카드 밖에서 따로 기억한다.
export function showUndo(next: Undo | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function UndoToast() {
  const undo = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-[84px] z-40 flex justify-center md:bottom-[26px]"
    >
      {undo && <Toast key={undoKey(undo)} undo={undo} />}
    </div>
  );
}

// 연달아 지우면 새 안내로 바뀌고 시간도 처음부터 다시 센다.
const keys = new WeakMap<Undo, number>();
let lastKey = 0;
function undoKey(undo: Undo) {
  if (!keys.has(undo)) keys.set(undo, ++lastKey);
  return keys.get(undo);
}

function Toast({ undo }: { undo: Undo }) {
  const [message, setMessage] = useState("지웠어요");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (pending) return;
    const timer = setTimeout(() => {
      if (current === undo) showUndo(null);
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [undo, pending]);

  return (
    <div className="pointer-events-auto flex h-14 w-full max-w-[420px] items-center justify-between gap-3 rounded-full bg-ink pr-1.5 pl-5 text-[15px] font-semibold text-white shadow-[0_10px_32px_rgba(22,24,27,0.26)]">
      {message}
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const problem = await orProblem(undo.restore());
            if (problem) setMessage(problem);
            else if (current === undo) showUndo(null);
          })
        }
        className="h-11 shrink-0 rounded-full bg-accent px-[18px] text-sm font-bold text-ink focus-visible:outline-white disabled:opacity-60"
      >
        되돌리기
      </button>
    </div>
  );
}
