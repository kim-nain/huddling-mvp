import { extractLinks } from "./extract-links";

// 저장하고 고칠 때의 규칙. 로그인 전(브라우저)과 후(서버)가 같이 쓴다.

export function titleProblem(title: string): string | null {
  if (!title) return "제목을 적어 주세요";
  if (title.length > 300) return "제목은 300자까지 쓸 수 있어요";
  return null;
}

export function memoProblem(memo: string): string | null {
  return memo.length > 100 ? "메모는 100자까지 쓸 수 있어요" : null;
}

export function readSaveForm(formData: FormData) {
  const links = extractLinks(String(formData.get("link") ?? ""));
  const memo = String(formData.get("memo") ?? "").trim();
  return {
    url: links[0] ?? "",
    memo: memo || null,
    problem:
      links.length === 0 ? "링크 주소를 붙여 넣어 주세요" : memoProblem(memo),
    savedMessage:
      links.length > 1 ? "링크가 여러 개라 첫 번째만 저장했어요" : "저장했어요",
  };
}
