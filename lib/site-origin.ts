import { headers } from "next/headers";

// 지금 열려 있는 사이트 주소 (내 컴퓨터면 http://localhost:3000, Vercel이면 그 주소)
export async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto =
    h.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
