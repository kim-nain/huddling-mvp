"use client";

import { useOptimistic, useState, useTransition } from "react";
import { orProblem } from "./try-action";
import type { Actions, Scrap } from "./types";
import { showUndo } from "./undo-toast";

// 스크랩 하나를 열고, 봄 표시를 바꾸고, 지우는 일.
export function useScrap(scrap: Scrap, actions: Actions) {
  // 누르면 바로 화면을 바꾸고, 저장에 실패하면 원래대로 돌아간다.
  const [seen, showSeen] = useOptimistic(scrap.is_seen);
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [removing, startRemoving] = useTransition();

  function changeSeen(next: boolean) {
    startTransition(async () => {
      showSeen(next);
      setMessage(await orProblem(actions.setSeen(scrap.id, next)));
    });
  }

  return {
    title: scrap.title ?? siteOf(scrap),
    site: siteOf(scrap),
    seen,
    message,
    removing,
    changeSeen,
    open: () => {
      if (!seen) changeSeen(true);
    },
    // 물어보는 일은 카드가 한다. 그래도 잘못 지웠으면 아래에 뜨는 '되돌리기'로 살린다.
    remove: () =>
      startRemoving(async () => {
        const problem = await orProblem(actions.removeScrap(scrap.id));
        setMessage(problem);
        if (!problem) {
          showUndo({ restore: () => actions.restoreScrap(scrap) });
        }
      }),
  };
}

export function siteOf(scrap: Pick<Scrap, "url" | "site_name">) {
  return scrap.site_name ?? new URL(scrap.url).hostname.replace(/^www\./, "");
}
