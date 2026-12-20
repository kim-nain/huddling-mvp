import { ScrapCard } from "./scrap-card";
import type { Actions, Category, Scrap } from "./types";

// 카드 목록: 휴대폰 2열, PC 4열
export function ScrapGrid({
  scraps,
  ...shared
}: {
  scraps: Scrap[];
  categories: Category[];
  actions: Actions;
  badge?: boolean;
}) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-4 md:gap-x-5">
      {scraps.map((scrap) => (
        <ScrapCard key={scrap.id} scrap={scrap} {...shared} />
      ))}
    </ul>
  );
}
