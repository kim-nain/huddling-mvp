"use client";

import { useState } from "react";
import { LinkIcon } from "./icons";

// 썸네일이 없거나 이미지 주소가 깨졌으면 기본 그림을 보여 준다.
// 크기와 둥근 정도는 쓰는 곳에서 className으로 정한다.
export function Thumbnail({
  src,
  className,
}: {
  src: string | null;
  className: string;
}) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return (
      <div
        aria-hidden
        className={`flex items-center justify-center bg-blank text-sub ${className}`}
      >
        <LinkIcon />
      </div>
    );
  }
  return (
    // 어느 사이트의 이미지든 와야 해서 next/image 대신 img를 쓴다.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      // 화면이 준비되기 전에 이미 깨진 이미지는 onError가 오지 않아서 한 번 더 확인한다.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setBroken(true);
      }}
      onError={() => setBroken(true)}
      className={`bg-blank object-cover ${className}`}
    />
  );
}
