import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

// 한글은 글자 묶음이 많아서 미리 받지 않고, 화면에 나온 글자만 받는다.
const noto = Noto_Sans_KR({ variable: "--font-noto", preload: false });

export const metadata: Metadata = {
  title: "줍줍",
  description: "링크를 붙여 넣으면 제목과 썸네일 카드로 모아 주는 스크랩 보관함",
};

export const viewport: Viewport = {
  themeColor: "#f3f4f5",
  // 글자판이 올라오면 화면을 줄여서, 맨 아래 링크 칸이 가려지지 않게 한다.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${noto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
