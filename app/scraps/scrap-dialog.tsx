"use client";

import { useState, useTransition } from "react";
import { Dialog, Problem, SubmitButton, TextField } from "./dialog";
import { PlusIcon } from "./icons";
import { Thumbnail } from "./thumbnail";
import { orProblem, TRY_LATER } from "./try-action";
import type { Actions, Category, Scrap } from "./types";
import { siteOf } from "./use-scrap";

// 제목, 메모, 카테고리를 한곳에서 적는 창. 저장한 직후와 고치기가 같이 쓴다.
export function ScrapDialog({
  title,
  buttonText,
  scrap,
  categories,
  defaultCategoryId = null,
  actions,
  onClose,
}: {
  title: string;
  buttonText: string;
  scrap: Scrap;
  categories: Category[];
  defaultCategoryId?: string | null;
  actions: Pick<Actions, "updateScrap" | "createCategory">;
  onClose: () => void;
}) {
  const before = {
    title: scrap.title ?? siteOf(scrap),
    memo: scrap.memo ?? "",
    category_id: scrap.category_id ?? defaultCategoryId,
  };
  const [draft, setDraft] = useState(before);
  // 새 카테고리 이름 칸. null이면 닫혀 있다.
  const [newName, setNewName] = useState<string | null>(null);
  // 목록이 새로 오기 전에도 방금 만든 카테고리가 보이게 한다.
  const [made, setMade] = useState<Category[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [making, startMaking] = useTransition();

  const choices = [
    ...categories,
    ...made.filter((m) => !categories.some((c) => c.id === m.id)),
  ];
  const isDirty =
    draft.title !== before.title ||
    draft.memo !== before.memo ||
    draft.category_id !== before.category_id ||
    Boolean(newName);

  function makeCategory() {
    if (making) return;
    startMaking(async () => {
      const result = await actions
        .createCategory(newName ?? "")
        .catch(() => ({ problem: TRY_LATER }));
      if ("problem" in result) {
        setMessage(result.problem);
        return;
      }
      setMade((list) => [...list, result.category]);
      setDraft((d) => ({ ...d, category_id: result.category.id }));
      setNewName(null);
      setMessage(null);
    });
  }

  return (
    <Dialog title={title} keepOpen={isDirty} onClose={onClose}>
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            startTransition(async () => {
              // 이름만 적고 '만들기'를 안 눌렀으면 잊지 않게 알려 준다.
              if (newName?.trim()) {
                setMessage("새 카테고리 옆의 '만들기'를 먼저 눌러 주세요");
                return;
              }
              const problem = await orProblem(
                actions.updateScrap(scrap.id, draft),
              );
              setMessage(problem);
              if (!problem) close();
            });
          }}
        >
          <Thumbnail
            src={scrap.thumbnail_url}
            className="mt-3.5 h-[120px] w-full rounded-[14px]"
          />
          <TextField
            id="scrap-title"
            label="제목"
            maxLength={300}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <TextField
            id="scrap-memo"
            label="메모"
            placeholder="왜 저장했나요? (안 적어도 돼요)"
            maxLength={100}
            value={draft.memo}
            onChange={(e) => setDraft({ ...draft, memo: e.target.value })}
          />
          <fieldset className="mt-5">
            <legend className="mb-2.5 text-[15px] font-bold">
              카테고리{" "}
              <span className="text-[13px] font-normal text-sub">
                안 골라도 돼요
              </span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {choices.map((c) => {
                const on = draft.category_id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    // 고른 것을 다시 누르면 카테고리를 뺀다.
                    onClick={() =>
                      setDraft({ ...draft, category_id: on ? null : c.id })
                    }
                    className={`h-11 rounded-full px-[17px] text-sm font-semibold ${
                      on ? "bg-ink text-white" : "bg-paper"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
              {newName === null ? (
                <button
                  type="button"
                  onClick={() => setNewName("")}
                  className="flex h-11 items-center gap-1 rounded-full border-[1.5px] border-dashed border-[#b4b9be] pr-4 pl-3 text-sm font-semibold"
                >
                  <PlusIcon />
                  새로 만들기
                </button>
              ) : (
                <div className="flex w-full gap-2">
                  <input
                    autoFocus
                    aria-label="새 카테고리 이름"
                    placeholder="예: 요리"
                    autoComplete="off"
                    maxLength={20}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        makeCategory();
                      }
                    }}
                    className="h-11 min-w-0 flex-1 rounded-[14px] bg-paper px-4 text-base placeholder:text-sub"
                  />
                  <button
                    type="button"
                    disabled={making}
                    onClick={makeCategory}
                    className="h-11 shrink-0 rounded-full bg-ink px-[18px] text-sm font-bold text-white disabled:opacity-60"
                  >
                    만들기
                  </button>
                </div>
              )}
            </div>
          </fieldset>
          <Problem message={message} />
          <SubmitButton pending={pending}>{buttonText}</SubmitButton>
        </form>
      )}
    </Dialog>
  );
}
