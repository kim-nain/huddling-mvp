import Link from "next/link";
import { ExampleCards } from "./example-cards";
import { ScrapCard } from "./scrap-card";
import type { CardActions, Scrap } from "./types";

// 안 본 개수, 필터, 카드 목록. 로그인 전과 후가 같은 화면을 쓴다.
export function LibraryView({
  scraps,
  unseenCount,
  isEmpty,
  unseenOnly,
  actions,
}: {
  scraps: Scrap[];
  unseenCount: number;
  isEmpty: boolean;
  unseenOnly: boolean;
  actions: CardActions;
}) {
  return (
    <>
      <h2 className="mt-4 text-xl font-bold">안 본 스크랩 {unseenCount}개</h2>
      <nav aria-label="보기" className="mt-2 flex gap-2 text-sm">
        <FilterLink href="/" active={!unseenOnly}>
          전체
        </FilterLink>
        <FilterLink href="/?filter=unseen" active={unseenOnly}>
          안 본 것
        </FilterLink>
      </nav>
      {isEmpty && <ExampleCards />}
      {!isEmpty && unseenOnly && scraps.length === 0 && (
        <p className="mt-4">다 봤어요!</p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {scraps.map((scrap) => (
          <ScrapCard key={scrap.id} scrap={scrap} actions={actions} />
        ))}
      </ul>
    </>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded border px-3 py-1 ${active ? "bg-black text-white" : ""}`}
    >
      {children}
    </Link>
  );
}
