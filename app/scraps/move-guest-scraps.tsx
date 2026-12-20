"use client";

import { startTransition, useEffect } from "react";
import { importScraps } from "./actions";
import { guestCategories, guestScraps } from "./guest-store";

// 한 번에 너무 많이 보내지 않도록 나눠서 옮긴다.
const CHUNK = 200;
let moving = false;

// 로그인하면 브라우저에 있던 것을 묻지 않고 계정으로 옮긴다 (decisions 1-3번).
// 실패하면 브라우저에 그대로 두고, 다음에 열 때 다시 옮긴다.
export function MoveGuestScraps() {
  useEffect(() => {
    const isEmpty = () =>
      guestScraps.read().length === 0 && guestCategories.read().length === 0;
    if (moving || isEmpty()) return;
    moving = true;
    startTransition(async () => {
      try {
        while (!isEmpty()) {
          const chunk = guestScraps.read().slice(0, CHUNK);
          if (!(await importScraps(chunk, guestCategories.read()))) break;
          const moved = new Set(chunk.map((s) => s.id));
          if (guestScraps.change((all) => all.filter((s) => !moved.has(s.id))))
            break;
          // 카테고리는 스크랩을 다 옮긴 다음에 비운다.
          if (guestScraps.read().length === 0 && guestCategories.change(() => []))
            break;
        }
      } catch (error) {
        console.error("스크랩 옮기기 실패:", error);
      } finally {
        moving = false;
      }
    });
  }, []);

  return null;
}
