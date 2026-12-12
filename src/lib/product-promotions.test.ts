import assert from "node:assert/strict";
import test from "node:test";
import { japanMonth, seasonalPriority, selectHomeProducts } from "./home-products";
import { hasFreshPrice } from "./product-price";
import { formatDate } from "./format";
import {
  activePromotions,
  hasFreshPromotionData,
  promotionLabels,
} from "./product-promotions";
import type { Product } from "./types";

const now = new Date("2026-07-26T03:00:00.000Z");

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "product-1",
    source: "rakuten",
    sourceItemId: "shop:item",
    title: "商品",
    description: null,
    maker: null,
    brand: null,
    imageUrl: null,
    price: 1000,
    fetchedAt: now.toISOString(),
    contentUpdatedAt: now.toISOString(),
    priceUpdatedAt: now.toISOString(),
    affiliateUrl: "https://example.com",
    categorySlug: "kitchen",
    reviewCount: null,
    reviewAverage: null,
    affiliateRate: null,
    postageIncluded: true,
    saleStartAt: "2026-07-25T00:00:00.000Z",
    saleEndAt: "2026-07-27T00:00:00.000Z",
    pointRate: 5,
    pointRateStartAt: "2026-07-25T00:00:00.000Z",
    pointRateEndAt: "2026-07-28T00:00:00.000Z",
    promotionFetchedAt: "2026-07-26T02:00:00.000Z",
    searchRank: 1,
    demandScore: 50,
    featuredScore: 70,
    score: 80,
    tier: "high",
    evidenceType: "推定",
    evidenceText: "商品情報をもとにした推定",
    judgedAt: now.toISOString(),
    checks: null,
    ...overrides,
  };
}

test("価格の表示は取得後30日まで。未来・日時不明・無効な金額を除く", () => {
  const boundary = new Date(now.getTime() - 30 * 86_400_000);
  assert.ok(hasFreshPrice(product({ priceUpdatedAt: boundary.toISOString() }), now));
  for (const priceUpdatedAt of [
    new Date(boundary.getTime() - 1).toISOString(),
    new Date(now.getTime() + 1).toISOString(),
    null,
    "invalid",
  ]) {
    assert.equal(hasFreshPrice(product({ priceUpdatedAt }), now), false);
  }
  for (const price of [0, -100, null, Number.NaN]) {
    assert.equal(hasFreshPrice(product({ price }), now), false);
  }
  assert.equal(formatDate("2026-11-30T15:00:00Z"), "2026/12/01時点");
});

test("日本時間の月替わりで贈答品の掲載を切り替え、通年の食品は残す", () => {
  assert.equal(japanMonth(new Date("2026-08-31T14:59:59Z")), 8);
  assert.equal(japanMonth(new Date("2026-08-31T15:00:00Z")), 9);
  assert.equal(seasonalPriority("お中元 夏ギフト そうめん", 7), 2);
  assert.equal(seasonalPriority("お中元 夏ギフト そうめん", 12), -1);
  assert.equal(seasonalPriority("お歳暮 お中元 詰め合わせ", 12), -1);
  assert.equal(seasonalPriority("【丑の日までにお届け】うなぎ", 12), -1);
  assert.equal(seasonalPriority("うなぎ 蒲焼", 12), 0);
  assert.equal(seasonalPriority("お歳暮", 7), -1);
  assert.equal(seasonalPriority("母の日ギフト", 5), 2);
  assert.equal(seasonalPriority("新米", 10), 1);
});

test("トップ両欄で季節に合う順に並べ、重複、古い価格、在庫切れ、カテゴリの偏りを避ける", () => {
  const winter = new Date("2026-12-07T00:00:00Z");
  const item = (id: string, title: string, overrides: Partial<Product> = {}) =>
    product({ id, title, priceUpdatedAt: winter.toISOString(), ...overrides });
  const old = product({ id: "old", title: "お歳暮" });
  const summer = item("summer", "お中元");
  const popular = item("popular", "年末年始ギフト");
  const unavailable = item("sold", "冬ギフト", { price: null });
  const selection = selectHomeProducts(
    [
      old, unavailable, summer, popular, item("all", "保存容器"),
      item("pot", "土鍋"), item("gift", "お歳暮"), item("low", "加湿器", { score: 40 }),
    ],
    [old, unavailable, summer, item("year", "湯のみ"), popular],
    winter,
  );
  assert.deepEqual(selection.popularProducts.map((p) => p.id), ["popular", "year"]);
  assert.deepEqual(selection.products.map((p) => p.id), ["gift", "pot"]);
  assert.deepEqual(selectHomeProducts([old], [summer], winter), { products: [], popularProducts: [] });
});

test("取得から48時間以内かつ期間内の販促条件だけを有効にする", () => {
  const target = product();

  assert.equal(hasFreshPromotionData(target, now), true);
  assert.deepEqual(activePromotions(target, now), {
    sale: true,
    postage: true,
    points: true,
  });
  assert.deepEqual(promotionLabels(target, now), [
    "期間限定セール",
    "送料無料対象",
    "ポイント5倍",
  ]);
});

test("終了日時を過ぎたセールとポイントアップは表示しない", () => {
  const target = product({
    saleEndAt: "2026-07-26T02:59:59.000Z",
    pointRateEndAt: "2026-07-26T02:59:59.000Z",
  });

  assert.deepEqual(activePromotions(target, now), {
    sale: false,
    postage: true,
    points: false,
  });
});
test("取得から48時間を超えた情報はすべて表示しない", () => {
  const target = product({
    promotionFetchedAt: "2026-07-24T02:59:59.000Z",
  });

  assert.equal(hasFreshPromotionData(target, now), false);
  assert.deepEqual(activePromotions(target, now), {
    sale: false,
    postage: false,
    points: false,
  });
});

test("冬のトップ・食品では旧年産、締切、判定の破損を除き、通常購入と寄付を別々に数える", async () => {
  const { categoryPageItems } = await import("./listing-policy");
  const { seasonalKeyword } = await import("./seasons");
  const winter = new Date("2026-12-12T00:00:00Z");
  const row = (title: string) => product({ id: title, title, priceUpdatedAt: winter.toISOString() });
  const items = [
    row("7/18/23:59まで★半額クーポン みそ"), row("７月１８日までクーポン しょうゆ"),
    row("お中元 そうめん"), row("令和７年産 米 10kg"), row("2025年産 ひとめぼれ"),
    { ...row("米"), evidenceText: "岩手県盛岘市産" },
    row("令和8年産 新米 5kg"), row("【ふるさと納税】うなぎ"), row("保温ボトル"),
  ];
  const ordinary = categoryPageItems(items, winter, false, 2, 1);
  assert.equal(ordinary.totalCount, 2);
  assert.equal(ordinary.totalPages, 2);
  assert.equal(ordinary.products[0].title, "保温ボトル");
  assert.equal(categoryPageItems(items, winter, true, 1, 60).totalCount, 1);
  assert.deepEqual(selectHomeProducts(items, [], winter).products.map(p => p.id), ["令和8年産 新米 5kg", "保温ボトル"]);
  assert.equal(seasonalKeyword("米 令和7年産 10kg", "food", winter), "米 令和8年産 10kg");
  assert.equal(seasonalKeyword("うなぎ 国産 お中元", "food", winter), "うなぎ 国産 お歳暮");
  assert.equal(seasonalKeyword("米 令和7年産", "food", new Date("2027-08-31T15:00Z")), "米 令和9年産");
});
