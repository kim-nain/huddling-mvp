import Link from "next/link";
import { GUEST_LIMIT } from "@/lib/scrap-input";
import { CategoryBar } from "./category-bar";
import { CategoryMenu } from "./category-menu";
import { EmptyLibrary } from "./empty-library";
import { ScrapCard } from "./scrap-card";
import { ScrapGrid } from "./scrap-grid";
import { ScrapSearch } from "./scrap-search";
import type { Actions, Category, Scrap, View } from "./types";

// 첫 화면에 보여 주는 개수. 나머지는 '모두 보기'에서 본다.
const HOME_UNSEEN = 4;
const HOME_ALL = 8;

// 로그인 전에는 자리가 3개 남았을 때부터 미리 알려 준다.
const WARN_FROM = GUEST_LIMIT - 3;

const TITLE =
  "text-2xl leading-[1.35] font-bold tracking-[-0.045em] md:text-[30px]";

type Props = {
  view: View;
  category: Category | null;
  categories: Category[];
  // 보관함에 있는 것 모두, 최근 순
  scraps: Scrap[];
  isGuest?: boolean;
  actions: Actions;
};

// 보관함 화면. 로그인 전과 후가 같은 화면을 쓴다.
export function LibraryView({ scraps, categories, actions, ...rest }: Props) {
  return (
    <ScrapSearch scraps={scraps} categories={categories} actions={actions}>
      <Shelf {...{ scraps, categories, actions }} {...rest} />
    </ScrapSearch>
  );
}

// 첫 화면과 목록 화면
function Shelf({
  view: asked,
  category,
  categories,
  scraps: all,
  isGuest = false,
  actions,
}: Props) {
  const view = category && asked === "home" ? "all" : asked;
  // 카테고리를 골랐으면 아래 목록과 개수는 모두 그 카테고리 안의 것이다.
  const scraps = category
    ? all.filter((s) => s.category_id === category.id)
    : all;
  // 안 본 것은 오래된 순, 전체는 최근 순 (decisions 8번)
  const unseen = scraps.filter((s) => !s.is_seen).reverse();
  const unseenCount = unseen.length;
  const totalCount = scraps.length;

  if (totalCount === 0 && !category) return <EmptyLibrary isGuest={isGuest} />;

  const shared = { categories, actions };
  const bar = (
    <>
      <CategoryBar
        categories={categories}
        current={category}
        createCategory={actions.createCategory}
      />
      {isGuest && all.length >= WARN_FROM && <LimitNotice count={all.length} />}
    </>
  );

  if (view !== "home") {
    const list = view === "unseen" ? unseen : scraps;
    const base = category ? `/?category=${category.id}&` : "/?";
    return (
      <>
        {bar}
        <div className="mt-5 flex items-center justify-between gap-3 md:mt-7">
          <h1 className={`min-w-0 ${TITLE}`}>
            {category
              ? `${category.name} ${totalCount}개`
              : view === "unseen"
                ? `안 본 스크랩 ${unseenCount}개`
                : `전체 스크랩 ${totalCount}개`}
          </h1>
          {category && (
            <CategoryMenu
              key={category.id}
              category={category}
              count={totalCount}
              actions={actions}
            />
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          {category ? (
            <p className="text-[15px] text-sub">안 본 것 {unseenCount}개</p>
          ) : (
            <Link
              href="/"
              className="flex h-11 items-center text-[15px] text-sub underline underline-offset-4"
            >
              처음으로
            </Link>
          )}
          <nav aria-label="보기" className="flex rounded-full bg-soft p-[3px]">
            <ViewLink href={`${base}filter=all`} active={view === "all"}>
              모두
            </ViewLink>
            <ViewLink href={`${base}filter=unseen`} active={view === "unseen"}>
              안 본 것
            </ViewLink>
          </nav>
        </div>
        {list.length > 0 ? (
          <ScrapGrid scraps={list} badge={view === "all"} {...shared} />
        ) : totalCount === 0 ? (
          <p className="mt-8 text-base text-sub">
            아직 비어 있어요. 카드의 연필 버튼을 눌러 이 카테고리를 골라 주세요.
          </p>
        ) : (
          <p className="mt-8 text-lg font-bold">다 봤어요!</p>
        )}
      </>
    );
  }

  return (
    <>
      {bar}
      {unseenCount === 0 ? (
        <>
          <h1 className={`mt-5 md:mt-7 ${TITLE}`}>
            <span className="marker">다 봤어요!</span>
          </h1>
          <p className="mt-2 text-base text-sub">
            밀린 스크랩이 하나도 없어요.
            <br />
            나중에 볼 링크가 생기면 <span className="md:hidden">아래에</span>
            <span className="max-md:hidden">위에</span> 넣어 두세요.
          </p>
        </>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between gap-3 md:mt-6">
            <h1 className={TITLE}>
              안 본 스크랩 <span className="marker">{unseenCount}개</span>
            </h1>
            {unseenCount > 1 && <SeeAll href="/?filter=unseen" />}
          </div>
          <p className="mb-3 text-[15px] text-sub">오래 기다린 것부터 보여요</p>
          {/* 휴대폰은 화면 끝까지 닿는 흰 띠에서 옆으로 넘기고, PC는 흰 상자에 4개를 놓는다. */}
          <section aria-label="안 본 스크랩" className="-mx-5 bg-white md:rounded-[28px]">
            <ul className="flex gap-3.5 overflow-x-auto px-5 py-4 [scrollbar-width:none] md:grid md:grid-cols-4 md:gap-5 md:py-5">
              {unseen.slice(0, HOME_UNSEEN).map((scrap) => (
                <ScrapCard
                  key={scrap.id}
                  scrap={scrap}
                  showAge
                  className="w-[152px] shrink-0 md:w-auto"
                  {...shared}
                />
              ))}
            </ul>
          </section>
        </>
      )}
      <section className="mt-6 md:mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-[-0.04em] md:text-[22px]">
            전체 스크랩 {totalCount}개
          </h2>
          {totalCount > HOME_ALL && <SeeAll href="/?filter=all" />}
        </div>
        <ScrapGrid scraps={scraps.slice(0, HOME_ALL)} badge {...shared} />
      </section>
    </>
  );
}

function SeeAll({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="-my-2 flex h-11 shrink-0 items-center text-sm font-semibold underline underline-offset-4"
    >
      모두 보기
    </Link>
  );
}

function ViewLink({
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
      className={`flex h-11 items-center rounded-full px-4 text-sm ${
        active ? "bg-white font-bold" : "font-semibold"
      }`}
    >
      {children}
    </Link>
  );
}

function LimitNotice({ count }: { count: number }) {
  return (
    <p className="mt-3 rounded-[18px] bg-white px-4 py-3 text-sm leading-[1.6] md:mt-4">
      <b>
        {count >= GUEST_LIMIT
          ? `로그인 전에 저장할 수 있는 ${GUEST_LIMIT}개가 다 찼어요.`
          : `로그인 전에는 ${GUEST_LIMIT - count}개 더 저장할 수 있어요.`}
      </b>{" "}
      <span className="text-sub">
        로그인하면 계속 모을 수 있고, 지금 스크랩도 그대로 옮겨져요.
      </span>
    </p>
  );
}
