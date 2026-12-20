"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { CloseIcon, SearchIcon } from "./icons";

type Search = {
  query: string;
  setQuery: (query: string) => void;
  // 휴대폰에서 돋보기를 눌러 맨 위 줄이 검색 칸으로 바뀐 상태
  open: boolean;
  setOpen: (open: boolean) => void;
};

const SearchContext = createContext<Search>({
  query: "",
  setQuery: () => {},
  open: false,
  setOpen: () => {},
});

// 맨 위의 검색 칸과 아래의 결과가 같은 '찾을 말'을 쓰게 한다.
export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <SearchContext value={{ query, setQuery, open, setOpen }}>
      {children}
    </SearchContext>
  );
}

export const useSearch = () => useContext(SearchContext);

// 맨 위 줄: 로고, 링크 칸, 찾기, 로그인/로그아웃.
// PC는 작은 검색 칸이 늘 보이고, 휴대폰은 돋보기를 누르면 줄 전체가 검색 칸이 된다.
export function Header({
  logo,
  saveForm,
  account,
}: {
  logo: React.ReactNode;
  saveForm: React.ReactNode;
  account: React.ReactNode;
}) {
  const { query, setQuery, open, setOpen } = useSearch();
  const input = useRef<HTMLInputElement>(null);
  const whenClosed = open ? "max-md:hidden" : "";

  // 휴대폰의 '뒤로 가기'로도 검색이 닫히게, 열 때 방문 기록을 하나 쌓아 둔다.
  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setQuery("");
    };
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [open, setOpen, setQuery]);

  return (
    <header className="flex min-h-11 items-center gap-2 md:gap-3">
      <div className={`mr-auto md:mr-6 ${whenClosed}`}>{logo}</div>
      {saveForm}
      <form
        role="search"
        // 휴대폰에서 '검색'을 누르면 글자판을 내려 결과를 보여 준다.
        onSubmit={(e) => {
          e.preventDefault();
          input.current?.blur();
        }}
        className={`h-12 min-w-0 items-center rounded-[18px] bg-white pl-4 outline-ink focus-within:outline-2 md:flex md:h-[52px] md:w-[220px] md:flex-none md:rounded-full md:pl-4 ${
          open ? "flex flex-1" : "max-md:hidden"
        }`}
      >
        <span className="text-sub">
          <SearchIcon />
        </span>
        <input
          ref={input}
          aria-label="스크랩 찾기"
          placeholder={open ? "제목, 메모, 사이트 이름으로 찾기" : "스크랩 찾기"}
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-ellipsis outline-none placeholder:text-sub md:px-2 md:text-[15px]"
        />
        {query && (
          <button
            type="button"
            aria-label="찾을 말 지우기"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="flex h-full w-11 shrink-0 items-center justify-center text-sub"
          >
            <CloseIcon />
          </button>
        )}
      </form>
      {open ? (
        <button
          type="button"
          onClick={() => window.history.back()}
          className="h-11 shrink-0 rounded-full bg-white px-[18px] text-sm font-semibold"
        >
          닫기
        </button>
      ) : (
        <button
          type="button"
          aria-label="스크랩 찾기"
          title="스크랩 찾기"
          onClick={() => {
            window.history.pushState(null, "", window.location.href);
            // 누른 순간 바로 초점을 줘야 휴대폰 글자판이 올라온다.
            flushSync(() => setOpen(true));
            input.current?.focus();
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white md:hidden"
        >
          <SearchIcon />
        </button>
      )}
      <div className={`shrink-0 ${whenClosed}`}>{account}</div>
    </header>
  );
}
