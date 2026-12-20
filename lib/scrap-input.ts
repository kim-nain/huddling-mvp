import { extractLinks } from "./extract-links";

// 저장하고 고칠 때의 규칙. 로그인 전(브라우저)과 후(서버)가 같이 쓴다.

// 로그인 전에 이 브라우저에 저장할 수 있는 개수 (decisions 1-2번)
export const GUEST_LIMIT = 30;

export function titleProblem(title: string): string | null {
  if (!title) return "제목을 적어 주세요";
  if (title.length > 300) return "제목은 300자까지 쓸 수 있어요";
  return null;
}

export function memoProblem(memo: string): string | null {
  return memo.length > 100 ? "메모는 100자까지 쓸 수 있어요" : null;
}

export function categoryProblem(name: string): string | null {
  if (!name) return "이름을 적어 주세요";
  if (name.length > 20) return "이름은 20자까지 쓸 수 있어요";
  return null;
}

// DB의 길이 제한과 같다 (supabase/migrations/20261220_limits.sql)
function linkProblem(link: string | undefined): string | null {
  if (!link) return "링크 주소를 붙여 넣어 주세요";
  return link.length > 8000 ? "주소가 너무 길어서 저장할 수 없어요" : null;
}

export function readSaveForm(formData: FormData) {
  const links = extractLinks(String(formData.get("link") ?? ""));
  return {
    url: links[0] ?? "",
    problem: linkProblem(links[0]),
    savedMessage:
      links.length > 1 ? "링크가 여러 개라 첫 번째만 저장했어요" : "저장했어요",
  };
}
