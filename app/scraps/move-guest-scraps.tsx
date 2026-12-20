"use client";

import { startTransition, useEffect } from "react";
import { importScraps } from "./actions";
import { readGuestScraps, removeGuestScraps } from "./guest-store";

// 한 번에 너무 많이 보내지 않도록 나눠서 옮긴다.
const CHUNK = 200;
let moving = false;

// 로그인하면 브라우저에 있던 스크랩을 묻지 않고 계정으로 옮긴다 (decisions 1-3번).
// 실패하면 브라우저에 그대로 두고, 다음에 열 때 다시 옮긴다.
export function MoveGuestScraps() {
  useEffect(() => {
    if (moving || readGuestScraps().length === 0) return;
    moving = true;
    startTransition(async () => {
      try {
        for (;;) {
          const chunk = readGuestScraps().slice(0, CHUNK);
          if (chunk.length === 0) break;
          if (!(await importScraps(chunk))) break;
          if (removeGuestScraps(chunk.map((s) => s.id))) break;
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
