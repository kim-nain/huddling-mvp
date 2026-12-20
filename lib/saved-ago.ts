// 저장한 지 얼마나 됐는지 쉬운 말로 바꾼다. 예: 3주 전
export function savedAgo(savedAt: string, now = Date.now()): string {
  const hours = Math.floor((now - Date.parse(savedAt)) / 3_600_000);
  if (!(hours >= 1)) return "방금";
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `${days}일 전`;
  if (days < 60) return `${Math.floor(days / 7)}주 전`;
  if (days < 365) return `${Math.floor(days / 30)}달 전`;
  return `${Math.floor(days / 365)}년 전`;
}
