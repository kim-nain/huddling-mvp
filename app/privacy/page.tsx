import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "../logo";

export const metadata: Metadata = { title: "개인정보처리방침 | 줍줍" };

const CONTACT = "andnain09@gmail.com";

// 저장하는 정보나 쓰는 서비스가 바뀌면 이 글도 같이 고친다.
export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-6 pb-12 leading-relaxed">
      <Logo />
      <h1 className="mt-7 text-[28px] leading-[1.32] font-bold tracking-[-0.045em] md:text-[34px]">개인정보처리방침</h1>
      <p className="mt-2">
        줍줍은 링크를 모아 카드로 보여 주는 스크랩 보관함이에요. 어떤 정보를 왜
        저장하고, 어떻게 지울 수 있는지 알려 드려요.
      </p>

      <Section title="1. 저장하는 정보">
        <li>
          <b>구글로 로그인할 때</b>: 구글 계정의 이메일, 이름, 프로필 사진 주소,
          계정 구분 번호. 구글 비밀번호는 받지 않아요.
        </li>
        <li>
          <b>스크랩할 때</b>: 링크 주소, 제목, 썸네일 주소, 사이트 이름, 메모,
          봄/안 봄 표시, 저장한 시각.
        </li>
        <li>
          <b>로그인하지 않고 쓸 때</b>: 스크랩은 지금 쓰는 브라우저에만 저장돼요.
          제목과 썸네일을 가져오려고 링크 주소를 줍줍 서버로 보내지만, 보관함에
          저장하지는 않아요. 나중에 로그인하면 브라우저에 있던 스크랩이 그 계정으로
          옮겨져요.
        </li>
        <li>
          <b>접속할 때</b>: 서비스를 운영하는 과정에서 IP 주소 같은 접속 기록이 아래
          3번 회사의 서버에 남을 수 있어요.
        </li>
      </Section>

      <Section title="2. 쓰는 이유">
        <li>로그인한 사람을 알아보고, 여러 기기에서 같은 스크랩을 보여 주려고 써요.</li>
        <li>오류를 찾고 서비스를 안전하게 운영하려고 써요.</li>
        <li>광고에 쓰거나 다른 사람에게 팔지 않아요.</li>
      </Section>

      <Section title="3. 함께 쓰는 서비스">
        <li>
          <b>Supabase</b>: 로그인 처리, 계정 정보와 스크랩 보관
        </li>
        <li>
          <b>Vercel</b>: 줍줍 사이트 운영
        </li>
        <li>
          <b>Google</b>: 구글 로그인
        </li>
        <li>이 회사들의 서버는 한국이 아닌 나라에 있을 수 있어요.</li>
        <li>
          저장한 링크의 제목과 썸네일을 가져올 때 줍줍 서버가 그 사이트에 접속해요.
          썸네일은 원래 사이트에서 바로 불러오기 때문에, 그 사이트에 내 IP 주소가
          전달될 수 있어요.
        </li>
      </Section>

      <Section title="4. 쿠키와 브라우저 저장 공간">
        <li>로그인 상태를 기억하려고 쿠키를 써요. 광고용 쿠키는 쓰지 않아요.</li>
        <li>로그인하기 전의 스크랩은 브라우저 저장 공간에 보관해요.</li>
      </Section>

      <Section title="5. 보관하고 지우기">
        <li>계정 정보와 스크랩은 직접 지우거나 삭제를 요청할 때까지 보관해요.</li>
        <li>스크랩은 카드의 ··· 버튼에 있는 ‘지우기’로 바로 지울 수 있고, 되살릴 수 없어요.</li>
        <li>
          계정을 지우고 싶으면 로그인에 쓴 이메일로 아래 주소에 알려 주세요.
          확인한 뒤 계정과 스크랩을 모두 지워요.
        </li>
        <li>
          로그인하기 전의 스크랩은 카드를 지우거나 브라우저의 사이트 데이터를 지우면
          없어져요.
        </li>
      </Section>

      <Section title="6. 문의">
        <li>
          내 정보를 보거나 고치거나 지우고 싶을 때, 궁금한 점이 있을 때 연락해 주세요:{" "}
          <a href={`mailto:${CONTACT}`} className="underline">
            {CONTACT}
          </a>
        </li>
        <li>내용이 바뀌면 이 페이지에 알려 드려요.</li>
      </Section>

      <p className="mt-8 text-sm text-sub">시행일: 2026년 12월 20일</p>
      <Link href="/" className="mt-6 inline-block underline underline-offset-4">
        줍줍으로 돌아가기
      </Link>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">{children}</ul>
    </section>
  );
}
