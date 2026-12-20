"use client";

import { useSyncExternalStore } from "react";
import {
  guestActions,
  guestCategories,
  guestScraps,
  saveGuestScrap,
} from "./guest-store";
import { LibraryView } from "./library-view";
import { SaveForm } from "./save-form";
import type { Category, View } from "./types";

const NONE: Category[] = [];

// 서버는 브라우저에 무엇이 있는지 몰라서, 화면이 준비될 때까지 빈 목록이다.
function useCategories() {
  return useSyncExternalStore(
    guestCategories.subscribe,
    guestCategories.read,
    () => NONE,
  );
}

export function GuestSaveForm({ categoryId }: { categoryId?: string }) {
  return (
    <SaveForm
      save={saveGuestScrap}
      categories={useCategories()}
      categoryId={categoryId}
      actions={guestActions}
    />
  );
}

// 로그인하지 않은 사람의 보관함. 브라우저에 있는 스크랩을 보여 준다.
export function GuestLibrary({
  view,
  categoryId,
}: {
  view: View;
  categoryId?: string;
}) {
  const categories = useCategories();
  const all = useSyncExternalStore(
    guestScraps.subscribe,
    guestScraps.read,
    () => null,
  );
  if (!all) return <p className="mt-8 text-sub">불러오는 중…</p>;

  return (
    <LibraryView
      view={view}
      category={categories.find((c) => c.id === categoryId) ?? null}
      categories={categories}
      scraps={all}
      isGuest
      actions={guestActions}
    />
  );
}
