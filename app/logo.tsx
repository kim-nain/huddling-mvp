"use client";

import Link from "next/link";
import { useSearch } from "./scraps/search";

export function Logo() {
  const { setQuery } = useSearch();
  return (
    <Link
      href="/"
      // 찾는 중에 누르면 찾기를 끝내고 첫 화면을 보여 준다.
      onClick={() => setQuery("")}
      className="shrink-0 text-xl font-extrabold tracking-tight md:text-[26px]"
    >
      <span className="marker">줍줍</span>
    </Link>
  );
}
