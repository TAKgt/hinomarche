import { japanMonth, seasonalPriority } from "./seasons";
import { FEATURES, matchesFeatureTitle } from "./features";
import { isSeasonalListing } from "./listing-policy";
import { isHometownTax } from "./product-title";
import { dailyWindow } from "./ingest-rotation";
import { judgmentInputHash } from "./product-freshness";
import type { RakutenOffer } from "./rakuten";

export const OFFER_REFRESH_LIMIT = 30;

export type OfferCandidate = {
  id: string;
  title: string;
  fetched_at: string | null;
  category_slug?: string;
  featured_score?: number;
  score?: number;
  review_count?: number | null;
  review_average?: number | null;
  price?: number | null;
};

export type OfferTarget = OfferCandidate & {
  source_item_id: string;
  item_url?: string | null;
  description: string | null;
  maker: string | null;
  brand: string | null;
  judgment_input_hash: string | null;
  updated_at: string;
};

/** 価格が失効した候補も含めて掲載面の上位を選ぶ。再照会の順序だけに使う。 */
export function selectOfferTargets(candidates: OfferCandidate[], now: Date) {
  const month = japanMonth(now);
  const cutoff = now.getTime() - 7 * 86_400_000;
  const selected = new Set<string>();
  const due = (item: OfferCandidate) =>
    !item.fetched_at || Date.parse(item.fetched_at) <= cutoff;
  const reserve = (pool: OfferCandidate[], slots: number) => {
    const available = pool.filter((item) => due(item) && !selected.has(item.id));
    for (const item of dailyWindow(available, slots, now.getTime() + 9 * 3600000)) {
      selected.add(item.id);
    }
  };

  const ranked = candidates.filter((item) => isSeasonalListing(item.title, now))
    .sort((a, b) => (b.featured_score ?? 0) - (a.featured_score ?? 0));
  const regular = ranked.filter((item) => !isHometownTax(item.title) && (item.score ?? 0) >= 50);
  const popular = regular.filter((item) => (item.review_average ?? 0) >= 4 && (item.review_count ?? 0) >= 100)
    .sort((a, b) => (b.review_count ?? 0) - (a.review_count ?? 0));
  const features = FEATURES.flatMap((feature) => ranked.filter((item) =>
    item.category_slug && feature.categorySlugs.includes(item.category_slug)
    && (item.score ?? 0) >= feature.minScore
    && (!feature.maxPrice || (item.price != null && item.price <= feature.maxPrice))
    && matchesFeatureTitle(feature, item.title)).slice(0, 3));
  const categories = [...new Set(ranked.map((item) => item.category_slug))].flatMap((slug) =>
    ranked.filter((item) => item.category_slug === slug && (slug !== "food" || !isHometownTax(item.title))).slice(0, 3));

  reserve(ranked.filter((item) => seasonalPriority(item.title, month) > 0), 6);
  reserve([...new Set([...regular.slice(0, 16), ...popular.slice(0, 8)])], 5);
  reserve([...new Set(features)], 6);
  reserve(categories, 7);
  reserve(candidates, OFFER_REFRESH_LIMIT - selected.size);
  return [...selected];
}

/** 判定材料に変更があるときは商品コードと元URLの一致を要求し、公開を止めて再判定を待つ。 */
export function offerUpdate(target: OfferTarget, offer: RakutenOffer, now: Date) {
  if (offer.itemCode !== target.source_item_id) return null;
  if (target.item_url && offer.itemUrl && target.item_url !== offer.itemUrl) return null;
  const original = target.judgment_input_hash ?? judgmentInputHash({
    source: "rakuten",
    title: target.title,
    description: target.description,
    maker: target.maker,
    brand: target.brand,
  });
  const received = judgmentInputHash({
    source: "rakuten",
    title: offer.title,
    description: offer.description,
    maker: null,
    brand: null,
  });
  const changed = original !== received;
  if (changed && (!target.item_url || target.item_url !== offer.itemUrl || !offer.captionReceived)) {
    return null;
  }
  const checkedAt = now.toISOString();
  return {
    price: offer.price,
    price_updated_at: offer.inStock ? checkedAt : null,
    rakuten_in_stock: offer.inStock,
    rakuten_stock_checked_at: checkedAt,
    fetched_at: checkedAt,
    last_seen_at: checkedAt,
    updated_at: checkedAt,
    ...((changed || !offer.inStock) && { promotion_fetched_at: null }),
    ...(changed && {
      title: offer.title,
      description: offer.description,
      image_url: offer.imageUrl,
      maker: null,
      brand: null,
      review_count: null,
      review_average: null,
      content_updated_at: checkedAt,
      judgment_input_hash: received,
      judgment_status: "pending" as const,
      is_published: false,
      featured_score: 0,
    }),
  };
}

export async function refreshOffers(
  targets: OfferTarget[],
  fetchOffer: (code: string) => Promise<RakutenOffer | null>,
  save: (target: OfferTarget, fields: NonNullable<ReturnType<typeof offerUpdate>>) => Promise<boolean>,
  deadline: number,
) {
  const counts = { attempted: 0, updated: 0, outOfStock: 0, missing: 0, changed: 0, pending: 0, conflict: 0, errors: 0 };
  let nextRequestAt = 0;
  for (const target of targets) {
    if (Math.max(Date.now(), nextRequestAt) + 8_000 >= deadline) break;
    const delay = nextRequestAt - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    nextRequestAt = Date.now() + 1100;
    counts.attempted++;
    try {
      const offer = await fetchOffer(target.source_item_id);
      if (!offer) {
        counts.missing++;
        continue;
      }
      const update = offerUpdate(target, offer, new Date());
      if (!update) {
        counts.changed++;
        continue;
      }
      if (!(await save(target, update))) {
        counts.conflict++;
        continue;
      }
      counts.updated++;
      if (update.judgment_status === "pending") counts.pending++;
      if (!offer.inStock) counts.outOfStock++;
    } catch {
      // URLやレスポンスに含まれる可能性のある認証情報をログへ渡さない。
      counts.errors++;
      if (counts.errors >= 3) break;
    }
  }
  return counts;
}
