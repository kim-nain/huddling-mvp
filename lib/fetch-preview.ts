import type { LookupFunction } from "node:net";
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import zlib from "node:zlib";

export type Preview = {
  title: string | null;
  thumbnailUrl: string | null;
  siteName: string;
};

// 저장할 때 5초 안에 카드가 생기도록, 가져오기는 4초까지만 기다린다.
const TIMEOUT_MS = 4000;
const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 5;

// 링크의 페이지를 한 번 열어 제목, 대표 이미지, 사이트 이름을 꺼낸다 (decisions 6번).
// 실패해도 오류를 내지 않고, 주소에서 꺼낸 사이트 이름만 돌려준다.
export async function fetchPreview(link: string): Promise<Preview> {
  const fallback = { title: null, thumbnailUrl: null, siteName: hostOf(link) };
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const videoId = youtubeId(link);
  if (videoId) return youtubePreview(videoId, signal);

  try {
    const { text: html, url } = await load(link, /html/i, signal);
    const meta = readMeta(html);
    const pageTitle = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
    const title = clean(
      meta["og:title"] ?? meta["twitter:title"] ?? pageTitle,
      300,
    );
    // 인스타처럼 막힌 글은 제목이 "Instagram"뿐이다. 이때는 못 가져온 것으로 본다.
    const onlySiteName =
      title?.toLowerCase().replace(/^- /, "") === hostOf(link).split(".")[0];
    return {
      title: onlySiteName ? null : title,
      thumbnailUrl: imageUrl(meta["og:image"] ?? meta["twitter:image"], url),
      siteName: clean(meta["og:site_name"], 100) ?? fallback.siteName,
    };
  } catch (error) {
    console.warn("미리보기 가져오기 실패:", hostOf(link), String(error));
    return fallback;
  }
}

export function hostOf(link: string): string {
  return new URL(link).hostname.replace(/^www\./, "");
}

function youtubeId(link: string): string | null {
  const url = new URL(link);
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const id =
    host === "youtu.be"
      ? url.pathname.split("/")[1]
      : host === "youtube.com"
        ? (url.searchParams.get("v") ??
          /^\/(?:shorts|live|embed)\/([^/]+)/.exec(url.pathname)?.[1])
        : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

// 유튜브는 배포된 서버에 빈 페이지를 주기도 해서, 공식 정보 주소(oEmbed)에서 제목을 가져온다.
// 썸네일 주소는 영상 번호로 정해져 있어서 제목을 못 가져와도 보여 줄 수 있다.
async function youtubePreview(
  id: string,
  signal: AbortSignal,
): Promise<Preview> {
  let title: string | null = null;
  try {
    const video = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
    const { text } = await load(
      `https://www.youtube.com/oembed?format=json&url=${video}`,
      /json/i,
      signal,
    );
    const data: unknown = JSON.parse(text)?.title;
    if (typeof data === "string") title = data.trim().slice(0, 300) || null;
  } catch (error) {
    console.warn("유튜브 제목 가져오기 실패:", String(error));
  }
  return {
    title,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    siteName: "YouTube",
  };
}

async function load(link: string, wanted: RegExp, signal: AbortSignal) {
  let url = new URL(link);
  // 네이버 블로그는 휴대폰용 페이지에만 글 제목과 이미지가 들어 있다.
  if (url.hostname === "blog.naver.com") url.hostname = "m.blog.naver.com";
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const res = await request(url, signal);
    const status = res.statusCode ?? 0;
    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy();
      url = new URL(res.headers.location, url);
      continue;
    }
    const type = res.headers["content-type"] ?? "";
    if (status !== 200 || !wanted.test(type)) {
      res.destroy();
      throw new Error(`HTTP ${status} ${type}`);
    }
    return { text: await readText(res, type), url };
  }
  throw new Error("주소 이동이 너무 많음");
}

function request(url: URL, signal: AbortSignal) {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("http(s) 주소가 아님");
  }
  // 숫자 주소는 lookup을 거치지 않으므로 여기서 따로 막는다.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && isPrivate(host)) throw new Error("안쪽 주소");

  const client = url.protocol === "https:" ? https : http;
  return new Promise<http.IncomingMessage>((resolve, reject) => {
    client
      .get(
        url,
        {
          signal,
          lookup: publicLookup,
          headers: {
            "user-agent":
              "Mozilla/5.0 (compatible; JupjupBot/1.0; link preview)",
            accept: "text/html,application/xhtml+xml,application/json;q=0.9",
            "accept-language": "ko,en;q=0.8",
            "accept-encoding": "gzip, br",
          },
        },
        resolve,
      )
      .on("error", reject);
  });
}

// 내 컴퓨터나 서버 안쪽으로 이어지는 주소는 열지 않는다.
const blocked = new net.BlockList();
for (const [ip, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24],
  ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) {
  blocked.addSubnet(ip, bits, "ipv4");
}
// IPv6는 공개용 주소(2000::/3)만 허용한다.
const publicV6 = new net.BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");

function isPrivate(ip: string): boolean {
  return net.isIPv4(ip)
    ? blocked.check(ip, "ipv4")
    : !publicV6.check(ip, "ipv6");
}

// 실제로 접속하는 순간의 IP를 검사한다.
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    if (addresses.some(({ address }) => isPrivate(address))) {
      return callback(new Error("안쪽 주소"), "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

// 미리보기 정보는 <head> 안에 있으므로 거기까지만 읽는다.
async function readText(res: http.IncomingMessage, type: string) {
  const encoding = res.headers["content-encoding"];
  const unzip =
    encoding === "br"
      ? zlib.createBrotliDecompress()
      : encoding
        ? zlib.createUnzip()
        : null;
  if (unzip) res.on("error", (error) => unzip.destroy(error));
  const body = unzip ? res.pipe(unzip) : res;

  const chunks: Buffer[] = [];
  let size = 0;
  let tail = "";
  try {
    for await (const chunk of body as AsyncIterable<Buffer>) {
      chunks.push(chunk);
      size += chunk.length;
      tail = tail.slice(-10) + chunk.toString("latin1");
      if (size > MAX_BYTES || /<\/head>/i.test(tail)) break;
    }
  } finally {
    res.destroy();
  }

  // 오래된 한국 사이트는 UTF-8이 아닌 글자 방식(EUC-KR)을 쓰기도 한다.
  const bytes = Buffer.concat(chunks);
  const charset =
    /charset=["']?([\w-]+)/i.exec(type)?.[1] ??
    /<meta[^>]+charset=["']?([\w-]+)/i.exec(bytes.toString("latin1"))?.[1] ??
    "utf-8";
  return new TextDecoder(charset).decode(bytes);
}

function readMeta(html: string): Record<string, string> {
  const meta: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\s(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
    }
    const name = (attrs.property ?? attrs.name)?.toLowerCase();
    if (name && attrs.content?.trim()) meta[name] ??= attrs.content;
  }
  return meta;
}

function clean(text: string | undefined, max: number): string | null {
  const value = decode(text ?? "").replace(/\s+/g, " ").trim();
  return [...value].slice(0, max).join("") || null;
}

function imageUrl(src: string | undefined, base: URL): string | null {
  const value = decode(src ?? "").trim();
  if (!value || !URL.canParse(value, base)) return null;
  const url = new URL(value, base);
  return /^https?:$/.test(url.protocol) && url.href.length <= 2000
    ? url.href
    : null;
}

// &amp; 같은 HTML 표기를 원래 글자로 바꾼다.
const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  middot: "·", hellip: "…", ndash: "–", mdash: "—",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
};
function decode(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? whole;
    const code = /^#x/i.test(name)
      ? parseInt(name.slice(2), 16)
      : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}
