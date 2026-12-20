import { GUEST_LIMIT } from "@/lib/scrap-input";

// 예시는 저장되지 않고, 눌러도 열리지 않는다 (decisions 10번).
const EXAMPLES = [
  { image: "/examples/1.svg", title: "겨울 니트 코디 10가지", info: "블로그 · 색 조합 참고" },
  { image: "/examples/2.svg", title: "초보자를 위한 영상 편집 기초", info: "영상 · 주말에 보기" },
  { image: "/examples/3.svg", title: "15분 만에 만드는 토마토 파스타", info: "레시피" },
];

// 보관함이 비었을 때만 보여 준다.
export function EmptyLibrary({ isGuest }: { isGuest: boolean }) {
  return (
    <>
      <h1 className="mt-9 text-[30px] leading-[1.34] font-bold tracking-[-0.045em] md:text-[34px]">
        나중에 보려던 링크, <br className="md:hidden" />
        <span className="marker">여기에</span> 모아 보세요
      </h1>
      <p className="mt-3 text-base leading-[1.6] text-sub">
        <span className="md:hidden">아래</span>
        <span className="max-md:hidden">위</span> 칸에 링크를 붙여 넣으면{" "}
        <br className="md:hidden" />
        제목과 사진이 있는 카드가 돼요.
      </p>
      {isGuest && (
        <p className="mt-3 text-base font-bold">
          로그인 없이 {GUEST_LIMIT}개까지 모을 수 있어요.{" "}
          <br className="md:hidden" />
          편하게 써 보세요.
        </p>
      )}
      <h2 className="mt-10 text-[17px] font-bold tracking-[-0.03em]">
        이렇게 모여요
      </h2>
      <ul className="mt-3.5 grid gap-2.5 md:grid-cols-3 md:gap-4">
        {EXAMPLES.map((example) => (
          <li
            key={example.title}
            className="flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-dashed border-[#b4b9be] p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={example.image}
              alt=""
              className="size-[76px] shrink-0 rounded-[14px] object-cover opacity-75"
            />
            <div className="min-w-0">
              <span className="rounded-full bg-blank px-2 py-0.5 text-[13px] font-semibold text-sub">
                예시
              </span>
              <p className="mt-1 text-[15px] leading-[1.4] font-semibold tracking-[-0.02em]">
                {example.title}
              </p>
              <p className="text-[13px] text-sub">{example.info}</p>
            </div>
          </li>
        ))}
      </ul>
      {isGuest && (
        <p className="mt-6 text-sm leading-[1.6] text-sub">
          로그인 전에는 이 브라우저에만 저장돼요.
          <br />
          구글로 계속하면 더 많이 모으고 다른 기기에서도 볼 수 있어요.
        </p>
      )}
    </>
  );
}
