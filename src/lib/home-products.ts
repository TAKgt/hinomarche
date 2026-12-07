import { hasFreshPrice } from "./product-price";
import { selectCategoryDiverseProducts } from "./product-selection";
import type { Product } from "./types";

// 販促語を除く前の商品名で判定する。通年使える「うなぎ」「そうめん」自体は除外しない。
const occasions = [
  { pattern: /お?中元|夏ギフト|暑中見舞|残暑見舞|丑の日|お盆ギフト/, months: [6, 7, 8] },
  { pattern: /お?歳暮|クリスマス|年末ギフト/, months: [11, 12] },
  { pattern: /おせち|年末年始|お正月|お年賀/, months: [11, 12, 1] },
  { pattern: /冬ギフト|寒中見舞/, months: [11, 12, 1, 2] },
  { pattern: /バレンタイン/, months: [1, 2] },
  { pattern: /ホワイトデー|卒業祝|入学祝|新生活/, months: [2, 3, 4] },
  { pattern: /母の日/, months: [4, 5] },
  { pattern: /父の日/, months: [5, 6] },
  { pattern: /敬老の日/, months: [8, 9] },
];

export function japanMonth(now: Date): number {
  return new Date(now.getTime() + 9 * 3_600_000).getUTCMonth() + 1;
}

export function seasonalPriority(title: string, month: number): number {
  const matching = occasions.filter(({ pattern }) => pattern.test(title));
  if (matching.length) {
    return matching.every(({ months }) => months.includes(month)) ? 2 : -1;
  }
  if ([11, 12, 1, 2].includes(month) && /土鍋|卓上鍋|鍋セット|鍋つゆ|加湿器|乾燥対策|湯たんぽ|毛布/.test(title)) return 1;
  if ([3, 4, 5].includes(month) && /桜柄|お花見|弁当箱/.test(title)) return 1;
  if ([6, 7, 8].includes(month) && /日傘|冷感|水出し|そうめん|素麺/.test(title)) return 1;
  if ([9, 10].includes(month) && /新米|栗菓子|秋の味覚/.test(title)) return 1;
  return 0;
}

export function selectHomeProducts(
  topCandidates: Product[],
  popularCandidates: Product[],
  now: Date,
) {
  const month = japanMonth(now);
  function inSeason(candidates: Product[]) {
    return candidates
      .filter((product) => product.score >= 50 && hasFreshPrice(product, now))
      .map((product) => ({ product, priority: seasonalPriority(product.title, month) }))
      .filter(({ priority }) => priority >= 0)
      .sort((a, b) => b.priority - a.priority)
      .map(({ product }) => product);
  }

  // レビュー条件のある先頭の欄を先に確保し、注目商品には別の商品を出す。
  const popularProducts = selectCategoryDiverseProducts(inSeason(popularCandidates), {
    limit: 4,
    maxPerCategory: 2,
  });
  const products = selectCategoryDiverseProducts(inSeason(topCandidates), {
    limit: 12,
    maxPerCategory: 2,
    excludeIds: new Set(popularProducts.map(({ id }) => id)),
  });
  return { products, popularProducts };
}
