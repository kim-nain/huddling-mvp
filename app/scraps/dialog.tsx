"use client";

import { useEffect, useState } from "react";
import { CloseIcon } from "./icons";

// 화면 위에 뜨는 창의 틀. 휴대폰은 아래쪽, PC는 가운데에 뜬다.
export function Dialog({
  title,
  keepOpen = false,
  onClose,
  children,
}: {
  title: string;
  // 쓰던 내용이 있으면 바깥을 잘못 눌러도 닫히지 않게 한다.
  keepOpen?: boolean;
  onClose: () => void;
  children: (close: () => void) => React.ReactNode;
}) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const close = () => dialog?.close();

  useEffect(() => {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // 휴대폰 글자판이 저절로 올라와 창을 가리지 않게, 칸이 아닌 창에 초점을 둔다.
    (dialog.querySelector<HTMLElement>("[data-autofocus]") ?? dialog).focus();
  }, [dialog]);

  return (
    <dialog
      ref={setDialog}
      tabIndex={-1}
      aria-label={title}
      onClose={onClose}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && !keepOpen) close();
      }}
      className="mx-auto mt-auto mb-3 w-[calc(100%-24px)] max-w-[480px] rounded-2xl bg-white text-ink outline-none backdrop:bg-ink/40 md:my-auto"
    >
      <div className="p-4 md:p-[22px]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-[19px] font-bold tracking-[-0.035em]">
            {title}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={close}
            className="-my-2.5 -mr-2.5 flex size-11 shrink-0 items-center justify-center text-sub"
          >
            <CloseIcon />
          </button>
        </div>
        {children(close)}
      </div>
    </dialog>
  );
}

export function TextField({
  id,
  label,
  ...input
}: { id: string; label: string } & React.ComponentProps<"input">) {
  return (
    <>
      <label htmlFor={id} className="mt-4 mb-2 block text-[15px] font-bold">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        className="h-[50px] w-full rounded-[14px] bg-paper px-4 text-base placeholder:text-sub"
        {...input}
      />
    </>
  );
}

export function Problem({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-2 text-sm font-semibold">
      {message}
    </p>
  );
}

export function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={pending}
      className="mt-5 h-[50px] w-full rounded-full bg-accent text-base font-bold disabled:opacity-60"
    >
      {pending ? "저장 중…" : children}
    </button>
  );
}

// 지우기 전에 묻는 창의 버튼 두 개
export function ConfirmButtons({
  pending = false,
  onCancel,
  onConfirm,
}: {
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="h-[50px] rounded-full bg-line text-base font-bold"
      >
        그대로 두기
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={onConfirm}
        className="h-[50px] rounded-full bg-accent text-base font-bold disabled:opacity-60"
      >
        지우기
      </button>
    </div>
  );
}
