import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

// 구글 로그인을 줍줍이 직접 받는다. 그래야 구글 화면에 줍줍 주소가 보인다.
// 구글 설정에 돌아올 주소로 등록한 곳에서만 쓰고, 다른 주소에서는 Supabase를 거친다.
const ORIGINS = ["https://jupjupbox.vercel.app", "http://localhost:3000"];

const COOKIE = "google-login";
const COOKIE_PATH = "/auth/google";

const clientId = () => process.env.GOOGLE_CLIENT_ID;
const clientSecret = () => process.env.GOOGLE_CLIENT_SECRET;
const returnTo = (origin: string) => `${origin}/auth/google`;

export function canUseGoogleDirectly(origin: string) {
  return Boolean(clientId() && clientSecret() && ORIGINS.includes(origin));
}

// 구글 계정 고르기 화면의 주소를 만든다.
// state와 nonce는 '이 브라우저에서 시작한 로그인'이 맞는지 돌아왔을 때 확인하는 값이다.
export async function startGoogleLogin(origin: string) {
  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  (await cookies()).set(COOKIE, `${state}.${nonce}`, {
    httpOnly: true,
    secure: origin.startsWith("https:"),
    sameSite: "lax",
    path: COOKIE_PATH,
    maxAge: 600,
  });

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId()!,
    redirect_uri: returnTo(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    // 구글에는 바꾼 값을 보내고, 원래 값은 Supabase가 맞춰 본다.
    nonce: createHash("sha256").update(nonce).digest("hex"),
    // 로그인할 때마다 구글 계정을 고르게 한다. 없으면 마지막 계정으로 바로 로그인된다.
    prompt: "select_account",
  }).toString();
  return url.toString();
}

// 구글이 준 code를 로그인 증명(token)으로 바꾼다. 이상하면 이유를 적어 멈춘다.
export async function finishGoogleLogin(origin: string, params: URLSearchParams) {
  const jar = await cookies();
  const [state, nonce] = jar.get(COOKIE)?.value.split(".") ?? [];
  // 한 번 쓴 값은 다시 쓰지 못하게 바로 지운다.
  jar.delete({ name: COOKIE, path: COOKIE_PATH });

  if (!state || !nonce || params.get("state") !== state) {
    throw new Error("이 브라우저에서 시작한 로그인이 아님");
  }
  const code = params.get("code");
  if (!code) throw new Error(params.get("error") ?? "code 없음");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: clientId()!,
      client_secret: clientSecret()!,
      redirect_uri: returnTo(origin),
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `구글 응답 ${response.status}`);

  return {
    provider: "google" as const,
    token: data.id_token as string,
    access_token: data.access_token as string,
    nonce,
  };
}
