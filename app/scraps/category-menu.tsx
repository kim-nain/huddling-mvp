"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { NameDialog } from "./category-bar";
import { ConfirmButtons, Dialog, Problem } from "./dialog";
import { MoreIcon } from "./icons";
import { orProblem } from "./try-action";
import type { Actions, Category } from "./types";

// 카테고리 제목 옆의 ··· 버튼: 이름 바꾸기, 카테고리 지우기
export function CategoryMenu({
  category,
  count,
  actions,
}: {
  category: Category;
  count: number;
  actions: Pick<Actions, "renameCategory" | "removeCategory">;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<"rename" | "remove" | null>(null);

  // 다른 곳을 누르거나 Esc를 누르면 닫는다.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const items = [
    ["이름 바꾸기", "rename"],
    ["카테고리 지우기", "remove"],
  ] as const;

  return (
    <div ref={root} className="relative z-20 shrink-0">
      <button
        aria-label={`${category.name} 카테고리 더 보기`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="-mr-3 flex size-11 items-center justify-center text-sub"
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 w-[168px] overflow-hidden rounded-[18px] bg-white py-1 shadow-[0_8px_28px_rgba(22,24,27,0.18)]">
          {items.map(([text, next]) => (
            <button
              key={next}
              onClick={() => {
                setOpen(false);
                setDialog(next);
              }}
              className="block h-11 w-full px-4 text-left text-[15px] font-medium hover:bg-paper focus-visible:-outline-offset-2"
            >
              {text}
            </button>
          ))}
        </div>
      )}
      {dialog === "rename" && (
        <NameDialog
          title="이름 바꾸기"
          buttonText="저장"
          value={category.name}
          onSave={(name) => actions.renameCategory(category.id, name)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "remove" && (
        <RemoveDialog
          category={category}
          count={count}
          removeCategory={actions.removeCategory}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

function RemoveDialog({
  category,
  count,
  removeCategory,
  onClose,
}: {
  category: Category;
  count: number;
  removeCategory: Actions["removeCategory"];
  onClose: () => void;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog title={`‘${category.name}’ 카테고리를 지울까요?`} onClose={onClose}>
      {(close) => (
        <>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-sub">
            카테고리만 없어져요.
            {count > 0 && (
              <>
                {" "}
                안에 있던 스크랩 {count}개는 지워지지 않고 ‘전체’에 그대로
                있어요.
              </>
            )}
          </p>
          <Problem message={message} />
          <ConfirmButtons
            pending={pending}
            onCancel={close}
            onConfirm={() =>
              startTransition(async () => {
                const problem = await orProblem(removeCategory(category.id));
                setMessage(problem);
                if (!problem) router.replace("/");
              })
            }
          />
        </>
      )}
    </Dialog>
  );
}
