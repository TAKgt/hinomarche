import { japanMonth, riceHarvestYear, seasonalPriority } from "./seasons";
import { hasFreshPrice } from "./product-price";
import { isHometownTax } from "./product-title";
import { hasInvalidEvidence } from "./evidence-text";
import type { Product } from "./types";

export function isSeasonalListing(title: string, now: Date) {
  const text = title.normalize("NFKC").replace(/\s/g, "");
  const month = japanMonth(now);
  if (seasonalPriority(text, month) < 0) return false;
  // 年のない締切は翌年の同日か判断できない。期限をうたう販促は常設欄に出さない。
  if (/(?:\d{1,2}[月/.]\d{1,2}日?|\d{1,2}:\d{2}).{0,24}(?:まで|限定|終了|クーポン|半額|割引|%OFF)|(?:クーポン|半額|割引|%OFF).{0,20}\d{1,2}[月/.]\d{1,2}|本日限定|本日まで/i.test(text)) return false;
  if (/新米/.test(text) && month < 8) return false;
  if (/米|コシヒカリ|ひとめぼれ|はえぬき|さがびより|つや姫|あきたこまち|ゆめぴりか|ななつぼし/.test(text)) {
    const crop = riceHarvestYear(now);
    for (const match of text.matchAll(/(?:令和(\d{1,2})|(20\d{2}))年産/g)) {
      const harvest = match[1] ? Number(match[1]) + 2018 : Number(match[2]);
      if (harvest !== crop && !(month === 8 && harvest === crop + 1)) return false;
    }
  }
  return true;
}

export function canList(product: Product, now: Date) {
  return !hasInvalidEvidence(product.evidenceText) && isSeasonalListing(product.title, now)
    && hasFreshPrice(product, now);
}

export function categoryPageItems(
  items: Product[], now: Date, donation: boolean | undefined,
  page: number, size: number,
) {
  const visible = items.filter((p) => canList(p, now)
    && (donation === undefined || isHometownTax(p.title) === donation));
  return {
    products: visible.slice((page - 1) * size, page * size),
    totalCount: visible.length,
    totalPages: Math.max(1, Math.ceil(visible.length / size)),
  };
}
