"use client";

import { useActionState, useRef, useState } from "react";
import { LoginDialog } from "./login-dialog";
import { ScrapDialog } from "./scrap-dialog";
import { useSearch } from "./search";
import { TRY_LATER } from "./try-action";
import type { Actions, Category, SaveResult } from "./types";

// 링크 칸. 휴대폰은 화면 맨 아래에 떠 있고, PC는 맨 위 가운데에 있다.
export function SaveForm({
  save,
  categories,
  categoryId,
  actions,
}: {
  save: (formData: FormData) => Promise<SaveResult>;
  categories: Category[];
  // 카테고리 화면에서 저장하면 그 카테고리를 미리 골라 둔다.
  categoryId?: string;
  actions: Pick<Actions, "updateScrap" | "createCategory">;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  const { setQuery, open: searching } = useSearch();
  const [link, setLink] = useState("");
  // 안내를 닫으면 그 저장 결과는 더 보여 주지 않는다.
  const [closed, setClosed] = useState<SaveResult | null>(null);
  const [result, action, pending] = useActionState(
    async (
      _prev: SaveResult | null,
      formData: FormData,
    ): Promise<SaveResult> => {
      const next: SaveResult = await save(formData).catch((error: unknown) => {
        console.error("저장 요청 실패:", error);
        return { saved: false, message: TRY_LATER };
      });
      // 저장하지 못했으면 쓴 내용을 그대로 남겨 둔다.
      if (next.saved) {
        setLink("");
        // 찾는 중이었으면 끝내고, 방금 저장한 카드를 보여 준다.
        setQuery("");
      }
      // 휴대폰 글자판을 내려서 뜨는 창이 가리지 않게 한다.
      if (next.saved || next.needsLogin) input.current?.blur();
      return next;
    },
    null,
  );
  const shown = pending || result === closed ? null : result;
  const saved = shown?.scrap;

  return (
    <>
      <div
        className={`fixed inset-x-3 bottom-3.5 z-30 md:relative md:inset-auto md:min-w-0 md:flex-1 ${
          searching ? "max-md:hidden" : ""
        }`}
      >
        <form
          action={action}
          className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_8px_28px_rgba(22,24,27,0.18)] has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-ink md:p-1 md:pl-5 md:shadow-none"
        >
          {/* 글과 링크를 여러 줄로 같이 붙여 넣어도 줄이 합쳐지지 않게 textarea를 쓴다. */}
          <textarea
            ref={input}
            name="link"
            aria-label="링크"
            placeholder="링크를 붙여 넣어 보세요"
            rows={1}
            enterKeyHint="done"
            autoCapitalize="none"
            spellCheck={false}
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              setClosed(result);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (!pending) e.currentTarget.form?.requestSubmit();
              }
            }}
            readOnly={pending}
            className="h-[46px] min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-base leading-[46px] md:h-11 md:leading-[44px] whitespace-pre outline-none placeholder:text-sub"
          />
          <button
            disabled={pending}
            className="h-[46px] shrink-0 rounded-full bg-ink md:h-11 px-[22px] text-[15px] font-bold text-white disabled:opacity-60"
          >
            {pending ? "저장 중…" : "저장"}
          </button>
        </form>
        <div
          role="status"
          className="absolute inset-x-0 bottom-full flex justify-center pb-2 md:top-full md:bottom-auto md:pt-2 md:pb-0"
        >
          {shown && !saved && !shown.needsLogin && (
            <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-[0_8px_28px_rgba(22,24,27,0.18)]">
              {shown.message}
            </p>
          )}
        </div>
      </div>
      {shown?.needsLogin && <LoginDialog onClose={() => setClosed(result)} />}
      {/* 링크는 이미 저장됐다. 창을 그냥 닫아도 스크랩은 남는다. */}
      {saved && (
        <ScrapDialog
          key={saved.id}
          title={shown.message}
          buttonText="등록"
          scrap={saved}
          categories={categories}
          defaultCategoryId={
            categories.find((c) => c.id === categoryId)?.id ?? null
          }
          actions={actions}
          onClose={() => setClosed(result)}
        />
      )}
    </>
  );
}
