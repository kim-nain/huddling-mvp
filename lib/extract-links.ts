// 붙여 넣은 글에서 http(s) 주소만 순서대로 꺼낸다 (decisions 4번).
export function extractLinks(text: string): string[] {
  const found = text.match(/https?:\/\/[^\s<>"]+/gi) ?? [];
  const links = found.map(trimEnd).filter((link) => URL.canParse(link));
  return [...new Set(links)];
}

// 주소 끝에 붙은 문장부호를 뗀다.
// 닫는 괄호는 주소 안에 짝이 있으면(예: 위키백과 주소) 남겨 둔다.
function trimEnd(link: string): string {
  for (;;) {
    const last = link.at(-1) ?? "";
    const open = { ")": "(", "]": "[", "}": "{" }[last];
    const unpaired =
      open !== undefined && link.split(last).length > link.split(open).length;
    if (!unpaired && !/[.,!?;:'’”…。，、」』】》〉]/.test(last)) return link;
    link = link.slice(0, -1);
  }
}
