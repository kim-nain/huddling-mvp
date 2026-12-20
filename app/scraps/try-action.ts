// 요청이 서버에 닿지 못했을 때(인터넷 끊김, 너무 많이 눌러서 잠깐 막힘) 보여 줄 말
export const TRY_LATER = "지금은 할 수 없어요. 잠시 뒤에 다시 해 주세요";

// 잡아 두지 않으면 화면 전체가 오류로 바뀐다.
export function orProblem(work: Promise<string | null>) {
  return work.catch((error: unknown) => {
    console.error("요청 실패:", error);
    return TRY_LATER;
  });
}
