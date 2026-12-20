"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Dialog, Problem, SubmitButton, TextField } from "./dialog";
import { PlusIcon } from "./icons";
import { useSearch } from "./search";
import { orProblem } from "./try-action";
import type { Actions, Category } from "./types";

// 로고 아래의 카테고리 줄: 전체, +, 만든 카테고리. 넘치면 옆으로 넘긴다.
export function CategoryBar({
  categories,
  current,
  searching = false,
  createCategory,
}: {
  categories: Category[];
  // 지금 보고 있는 카테고리. null이면 전체
  current: Category | null;
  // 찾는 중에는 아무것도 고르지 않은 모양이다.
  searching?: boolean;
  createCategory: Actions["createCategory"];
}) {
  const [creating, setCreating] = useState(false);

  return (
    <>
      <nav
        aria-label="카테고리"
        className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mt-5"
      >
        <Chip href="/" active={!current && !searching}>
          전체
        </Chip>
        <button
          aria-label="카테고리 만들기"
          title="카테고리 만들기"
          onClick={() => setCreating(true)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-soft"
        >
          <PlusIcon />
        </button>
        {categories.map((c) => (
          <Chip key={c.id} href={`/?category=${c.id}`} active={c === current}>
            {c.name}
          </Chip>
        ))}
      </nav>
      {creating && (
        <NameDialog
          title="새 카테고리"
          buttonText="만들기"
          onSave={async (name) => {
            const result = await createCategory(name);
            return "problem" in result ? result.problem : null;
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  const { setQuery } = useSearch();
  return (
    <Link
      href={href}
      onClick={() => setQuery("")}
      aria-current={active ? "page" : undefined}
      className={`flex h-11 shrink-0 items-center rounded-full px-[17px] text-sm font-semibold ${
        active ? "bg-ink text-white" : "bg-white"
      }`}
    >
      {children}
    </Link>
  );
}

// 카테고리를 만들거나 이름을 바꾸는 창
export function NameDialog({
  title,
  buttonText,
  value = "",
  onSave,
  onClose,
}: {
  title: string;
  buttonText: string;
  value?: string;
  onSave: (name: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const [name, setName] = useState(value);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog title={title} keepOpen={name !== value} onClose={onClose}>
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            startTransition(async () => {
              const problem = await orProblem(onSave(name));
              setMessage(problem);
              if (!problem) close();
            });
          }}
        >
          <TextField
            id="category-name"
            label="이름"
            placeholder="예: 요리"
            maxLength={20}
            data-autofocus
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Problem message={message} />
          <SubmitButton pending={pending}>{buttonText}</SubmitButton>
        </form>
      )}
    </Dialog>
  );
}
