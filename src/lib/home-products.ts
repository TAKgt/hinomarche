import { isHometownTax } from "./product-title";
import { selectCategoryDiverseProducts } from "./product-selection";
import type { Product } from "./types";
import { japanMonth, seasonalPriority } from "./seasons";
import { canList } from "./listing-policy";

export { japanMonth, seasonalPriority };

export function selectHomeProducts(
  topCandidates: Product[],
  popularCandidates: Product[],
  now: Date,
) {
  const month = japanMonth(now);
  function inSeason(candidates: Product[]) {
    return candidates
      .filter((product) => product.score >= 50 && !isHometownTax(product.title) && canList(product, now))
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
