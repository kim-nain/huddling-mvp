"use client";

import { useState } from "react";
import { savedAgo } from "@/lib/saved-ago";
import { ConfirmButtons, Dialog } from "./dialog";
import { PencilIcon, TrashIcon } from "./icons";
import { ScrapDialog } from "./scrap-dialog";
import { ScrapLink } from "./scrap-link";
import { Thumbnail } from "./thumbnail";
import type { Actions, Category, Scrap } from "./types";
import { useScrap } from "./use-scrap";

const ICON_BUTTON = "flex size-11 items-center justify-center text-sub";

// 스크랩 카드. 어느 화면에서나 같은 모양과 크기로 보여 준다.
export function ScrapCard({
  scrap,
  categories,
  actions,
  badge = false,
  showAge = false,
  className = "",
}: {
  scrap: Scrap;
  categories: Category[];
  actions: Actions;
  // 본 것과 안 본 것이 섞인 목록에서만 배지를 붙인다. 누르면 봄/안 봄이 바뀐다.
  badge?: boolean;
  // 사이트 이름 대신 저장한 지 얼마나 됐는지 보여 준다.
  showAge?: boolean;
  className?: string;
}) {
  const { title, site, seen, message, removing, changeSeen, open, remove } =
    useScrap(scrap, actions);
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);

  return (
    // 지우면 바로 사라진다. 실패하면 이유와 함께 다시 나타난다.
    <li hidden={removing} className={`relative min-w-0 ${className}`}>
      <Thumbnail
        src={scrap.thumbnail_url}
        className="h-[132px] w-full rounded-[18px] md:h-[170px]"
      />
      {badge && (
        <button
          aria-label={`${title}: ${seen ? "안 봄" : "봄"}으로 바꾸기`}
          onClick={() => changeSeen(!seen)}
          // 배지는 작아도 손가락으로 누르기 쉽게 누르는 자리를 넓힌다.
          className={`absolute top-2.5 left-2.5 z-10 rounded-full px-[11px] py-[5px] text-[13px] leading-[1.35] font-bold ring-1 ring-ink/10 backdrop-blur-[10px] after:absolute after:-inset-2.5 hover:bg-white ${
            seen ? "bg-white/72 text-[#3f444a]" : "bg-white/78"
          }`}
        >
          {seen ? "봄" : "안 봄"}
        </button>
      )}
      <p
        className={`mt-2.5 line-clamp-2 text-[15px] leading-[1.45] tracking-[-0.02em] ${
          seen ? "font-medium text-sub" : "font-bold"
        }`}
      >
        <ScrapLink url={scrap.url} onOpen={open}>
          {title}
        </ScrapLink>
      </p>
      <div className="mt-1 flex items-start justify-between gap-1 text-[13px] text-sub">
        {/* 서버와 브라우저가 그린 때가 달라 '방금' 같은 글자가 다를 수 있다. */}
        <p suppressHydrationWarning className="line-clamp-2 min-w-0">
          {showAge ? savedAgo(scrap.created_at) : site}
          {scrap.memo && ` · ${scrap.memo}`}
        </p>
        <div className="relative z-10 -my-3 -mr-3 flex shrink-0">
          <button
            aria-label={`${title} 고치기`}
            title="고치기"
            onClick={() => setEditing(true)}
            className={ICON_BUTTON}
          >
            <PencilIcon />
          </button>
          <button
            aria-label={`${title} 지우기`}
            title="지우기"
            onClick={() => setAsking(true)}
            className={`-ml-1 ${ICON_BUTTON}`}
          >
            <TrashIcon />
          </button>
        </div>
      </div>
      {message && (
        <p role="alert" className="mt-1 text-[13px] font-semibold">
          {message}
        </p>
      )}
      {asking && (
        <Dialog title="이 스크랩을 지울까요?" onClose={() => setAsking(false)}>
          {(close) => (
            <>
              <p className="mt-2.5 line-clamp-2 text-[15px] leading-[1.6] text-sub">
                {title}
              </p>
              <ConfirmButtons
                onCancel={close}
                onConfirm={() => {
                  close();
                  remove();
                }}
              />
            </>
          )}
        </Dialog>
      )}
      {editing && (
        <ScrapDialog
          title="고치기"
          buttonText="저장"
          scrap={scrap}
          categories={categories}
          actions={actions}
          onClose={() => setEditing(false)}
        />
      )}
    </li>
  );
}
