// 보관함이 비었을 때만 보여 주는 예시. 저장되지 않고, 눌러도 열리지 않는다 (decisions 10번).
const EXAMPLES = [
  { icon: "🧶", title: "겨울 니트 코디 10가지", site: "블로그", memo: "색 조합 참고" },
  { icon: "🎬", title: "초보자를 위한 영상 편집 기초", site: "영상", memo: "주말에 보기" },
  { icon: "🍝", title: "15분 만에 만드는 토마토 파스타", site: "레시피", memo: null },
];

export function ExampleCards() {
  return (
    <section className="mt-4">
      <p>아직 스크랩이 없어요. 위 칸에 링크를 붙여 넣어 보세요. 이렇게 카드로 모여요.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {EXAMPLES.map((example) => (
          <li
            key={example.title}
            className="rounded border border-dashed p-3 text-sm opacity-70"
          >
            <div
              aria-hidden
              className="flex aspect-video items-center justify-center rounded bg-gray-200 text-3xl"
            >
              {example.icon}
            </div>
            <p className="mt-2 text-xs text-gray-500">예시</p>
            <p className="mt-1 line-clamp-2 break-words font-medium">
              {example.title}
            </p>
            <p className="mt-1 text-xs text-gray-500">{example.site}</p>
            {example.memo && <p className="mt-2">{example.memo}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
