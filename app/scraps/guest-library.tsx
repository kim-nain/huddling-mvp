"use client";

import { useSyncExternalStore } from "react";
import {
  guestActions,
  readGuestScraps,
  saveGuestScrap,
  subscribeGuestScraps,
} from "./guest-store";
import { LibraryView } from "./library-view";
import { SaveForm } from "./save-form";

// 로그인하지 않은 사람의 보관함. 브라우저에 있는 스크랩을 보여 준다.
export function GuestLibrary({ unseenOnly }: { unseenOnly: boolean }) {
  // 서버는 브라우저에 무엇이 있는지 몰라서, 화면이 준비될 때까지 null이다.
  const scraps = useSyncExternalStore(
    subscribeGuestScraps,
    readGuestScraps,
    () => null,
  );
  const unseen = scraps?.filter((s) => !s.is_seen) ?? [];

  return (
    <>
      <SaveForm save={saveGuestScrap} />
      {scraps ? (
        <LibraryView
          scraps={unseenOnly ? unseen : scraps}
          unseenCount={unseen.length}
          isEmpty={scraps.length === 0}
          unseenOnly={unseenOnly}
          actions={guestActions}
        />
      ) : (
        <p className="mt-4 text-sm text-gray-500">불러오는 중…</p>
      )}
    </>
  );
}
