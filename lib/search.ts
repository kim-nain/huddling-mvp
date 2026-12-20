// 사이트 이름이 영어로 저장돼도 한글로 찾을 수 있게 한다.
const KOREAN_NAMES: [site: string, name: string][] = [
  ["youtube.com", "유튜브"],
  ["youtu.be", "유튜브"],
  ["instagram.com", "인스타그램"],
  ["naver.com", "네이버"],
  ["pinterest.", "핀터레스트"],
];

type Searchable = {
  url: string;
  title: string | null;
  site_name: string | null;
  memo: string | null;
};

// 대문자와 소문자를 구별하지 않는다. 맥에서 온 한글은 자모가 나뉘어 있을 수 있어 합친다.
const clean = (text: string) => text.normalize("NFC").toLowerCase();

// 제목, 메모, 사이트 이름에서 찾는다. 낱말이 여러 개면 모두 들어 있는 것만 남긴다.
export function searchScraps<T extends Searchable>(scraps: T[], query: string) {
  // 한글을 치는 도중의 마지막 자음('요ㄹ')은 빼고 찾는다.
  const words = clean(query)
    .replace(/[ㄱ-ㅎㅏ-ㅣ]$/, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return scraps;

  return scraps.filter((scrap) => {
    const host = URL.canParse(scrap.url) ? new URL(scrap.url).hostname : "";
    const names = KOREAN_NAMES.filter(([site]) => host.includes(site));
    // 띄어쓰기가 달라도 찾을 수 있게 빈칸을 없앤다. 칸끼리는 이어지지 않게 나눈다.
    const text = [scrap.title, scrap.memo, scrap.site_name, host, ...names.map(([, name]) => name)]
      .map((part) => clean(part ?? "").replace(/\s+/g, ""))
      .join("\n");
    return words.every((word) => text.includes(word));
  });
}
