import { japanMonth, seasonalPriority } from "./home-products";
import { dailyWindow } from "./ingest-rotation";
import { judgmentInputHash } from "./product-freshness";
import type { RakutenOffer } from "./rakuten";

export const OFFER_REFRESH_LIMIT = 30;

export type OfferCandidate = {
  id: string;
  title: string;
  fetched_at: string | null;
};

export type OfferTarget = OfferCandidate & {
  source_item_id: string;
  description: string | null;
  maker: string | null;
  brand: string | null;
  judgment_input_hash: string | null;
  updated_at: string;
};

/** 固定順の全公開商品を日替わりで巡回。季節商品は最大6枠を先に確保する。 */
export function selectOfferTargets(candidates: OfferCandidate[], now: Date) {
  const month = japanMonth(now);
  const cutoff = now.getTime() - 7 * 86_400_000;
  const due = (item: OfferCandidate) =>
    !item.fetched_at || Date.parse(item.fetched_at) <= cutoff;
  const seasonal = candidates.filter((item) => due(item) && seasonalPriority(item.title, month) > 0);
  const slots = Math.min(6, seasonal.length);
  const selected = new Set(dailyWindow(seasonal, slots, now.getTime()).map(({ id }) => id));
  // 失敗や掲載終了が続く商品があっても、翌日は別の商品から再開する。
  const start = Math.floor(now.getTime() / 86_400_000) * (OFFER_REFRESH_LIMIT - slots);
  for (let i = 0; i < candidates.length && selected.size < OFFER_REFRESH_LIMIT; i++) {
    const item = candidates[(start + i) % candidates.length];
    if (due(item)) selected.add(item.id);
  }
  return [...selected];
}

/** 確認できた同一商品の販売条件だけを書き換える。商品差し替えは通常収集の再判定に任せる。 */
export function offerUpdate(target: OfferTarget, offer: RakutenOffer, now: Date) {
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
  if (original !== received) return null;
  const checkedAt = now.toISOString();
  return {
    price: offer.price,
    price_updated_at: offer.inStock ? checkedAt : null,
    rakuten_in_stock: offer.inStock,
    rakuten_stock_checked_at: checkedAt,
    fetched_at: checkedAt,
    last_seen_at: checkedAt,
    updated_at: checkedAt,
    ...(!offer.inStock && { promotion_fetched_at: null }),
  };
}

export async function refreshOffers(
  targets: OfferTarget[],
  fetchOffer: (code: string) => Promise<RakutenOffer | null>,
  save: (target: OfferTarget, fields: NonNullable<ReturnType<typeof offerUpdate>>) => Promise<boolean>,
  deadline: number,
) {
  const counts = { attempted: 0, updated: 0, outOfStock: 0, missing: 0, changed: 0, conflict: 0, errors: 0 };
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
      if (!offer.inStock) counts.outOfStock++;
    } catch {
      // URLやレスポンスに含まれる可能性のある認証情報をログへ渡さない。
      counts.errors++;
      if (counts.errors >= 3) break;
    }
  }
  return counts;
}
