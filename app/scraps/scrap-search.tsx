"use client";

import { searchScraps } from "@/lib/search";
import { CategoryBar } from "./category-bar";
import { ScrapGrid } from "./scrap-grid";
import { useSearch } from "./search";
import type { Actions, Category, Scrap } from "./types";

// 찾는 중이면 찾은 카드를, 아니면 원래 화면(children)을 보여 준다.
// 글자를 치는 대로 거르고, 찾는 말은 이 화면 밖으로 보내지 않는다.
export function ScrapSearch({
  scraps,
  children,
  ...shared
}: {
  // 보관함에 있는 것 모두, 최근 순
  scraps: Scrap[];
  categories: Category[];
  actions: Actions;
  children: React.ReactNode;
}) {
  const { query, open } = useSearch();
  const asked = query.trim();
  if (!open && !asked) return children;

  const found = searchScraps(scraps, query);
  return (
    <>
      {/* PC는 찾는 동안에도 카테고리 줄이 그대로 있다. */}
      {scraps.length > 0 && (
        <div className={open ? "max-md:hidden" : ""}>
          <CategoryBar
            categories={shared.categories}
            current={null}
            searching
            createCategory={shared.actions.createCategory}
          />
        </div>
      )}
      <h1
        role="status"
        className="mt-5 text-[15px] text-sub md:mt-7 md:text-[22px] md:leading-[1.35] md:font-bold md:tracking-[-0.04em] md:text-ink"
      >
        {scraps.length === 0
          ? "아직 저장한 스크랩이 없어요. 링크를 먼저 저장해 보세요."
          : !asked
            ? `전체 스크랩 ${scraps.length}개`
            : found.length > 0
              ? `${found.length}개 찾았어요`
              : `‘${asked}’에 맞는 스크랩이 없어요. 다른 낱말로 찾아보세요.`}
      </h1>
      <ScrapGrid scraps={found} badge {...shared} />
    </>
  );
}
