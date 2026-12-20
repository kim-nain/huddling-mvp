"use client";

import { signInWithGoogle } from "@/app/auth/actions";
import { GUEST_LIMIT } from "@/lib/scrap-input";
import { Dialog } from "./dialog";

// 로그인 전에 저장할 수 있는 개수가 다 찼는데 더 저장하려고 할 때 뜨는 창
export function LoginDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title={`${GUEST_LIMIT}개를 다 모았어요!`} onClose={onClose}>
      {(close) => (
        <>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-sub">
            로그인하면 계속 모을 수 있어요. 지금까지 모은 스크랩도 그대로
            옮겨지고, 휴대폰과 PC에서 같이 볼 수 있어요.
          </p>
          <form action={signInWithGoogle} className="mt-5 grid gap-2">
            <button className="h-[50px] rounded-full bg-accent text-base font-bold">
              구글로 계속하기
            </button>
            <button
              type="button"
              onClick={close}
              className="h-[50px] rounded-full bg-line text-base font-bold"
            >
              나중에
            </button>
          </form>
        </>
      )}
    </Dialog>
  );
}
