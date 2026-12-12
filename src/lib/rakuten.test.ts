import assert from "node:assert/strict";
import test from "node:test";
import { offerUpdate, refreshOffers, selectOfferTargets, type OfferTarget } from "./offer-refresh";
import { judgmentInputHash } from "./product-freshness";
import {
  buildRakutenAffiliateUrl,
  parseRakutenOffer,
  rakutenItemToRawProduct,
} from "./rakuten";

const checked = new Date("2026-12-07T04:00:00+09:00");
const target: OfferTarget = {
  id: "tea",
  title: "緑茶 100g",
  source_item_id: "shop:tea",
  description: "静岡県産",
  maker: null,
  brand: null,
  judgment_input_hash: null,
  updated_at: "2026-07-01T00:00:00Z",
  fetched_at: null,
};
const response = {
  itemCode: target.source_item_id,
  itemName: target.title,
  itemCaption: target.description,
  itemPrice: 1080,
  availability: 1,
};

test("商品コード、在庫、価格のいずれかが曖昧なら価格を更新しない", () => {
  for (const invalid of [
    { itemCode: "shop:other" }, { availability: undefined }, { availability: 2 },
    { itemName: "" }, { itemPrice: 0 }, { itemPrice: "1000" }, { itemPrice: 1.25 },
  ]) {
    assert.equal(parseRakutenOffer(target.source_item_id, { ...response, ...invalid }), null);
  }
});

test("商品内容が一致した場合だけ価格と在庫を更新し、売り切れなら価格と販促を取り下げる", () => {
  const offer = parseRakutenOffer(target.source_item_id, response);
  assert.ok(offer);
  const fields = offerUpdate(target, offer, checked);
  assert.ok(fields);
  assert.equal(fields.price, 1080);
  assert.equal(fields.price_updated_at, checked.toISOString());
  assert.equal(fields.rakuten_stock_checked_at, checked.toISOString());
  assert.equal(fields.rakuten_in_stock, true);
  assert.equal("promotion_fetched_at" in fields, false);
  assert.equal("judged_at" in fields, false);
  const hash = judgmentInputHash({ ...target, source: "rakuten" });
  const current = { ...target, judgment_input_hash: hash };
  assert.deepEqual(offerUpdate(current, offer, checked), fields);
  assert.equal(offerUpdate(current, { ...offer, title: "緑茶 200g" }, checked), null);
  assert.equal(offerUpdate(target, { ...offer, description: "別の産地" }, checked), null);

  const soldOut = parseRakutenOffer(target.source_item_id, { ...response, availability: "0" });
  assert.ok(soldOut);
  const sold = offerUpdate(target, soldOut, checked);
  assert.ok(sold);
  assert.equal(sold.rakuten_in_stock, false);
  assert.equal(sold.price, null);
  assert.equal(sold.price_updated_at, null);
  assert.equal(sold.promotion_fetched_at, null);
});

test("7日以上未取得の商品を日替わりで最大30件選び、季節の商品に先頭枠を確保する", () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ ...target, id: String(i) }));
  const recent = { ...target, id: "new", fetched_at: checked.toISOString() };
  const seasonal = { ...target, id: "gift", title: "お歳暮", fetched_at: "2026-11-30T04:00:00+09:00" };
  const candidates = [recent, ...items, seasonal];
  const today = selectOfferTargets(candidates, checked);
  const tomorrow = selectOfferTargets(candidates, new Date(checked.getTime() + 86_400_000));
  assert.equal(today[0], seasonal.id);
  assert.equal(new Set(today).size, 30);
  assert.equal(today.includes(recent.id), false);
  assert.notDeepEqual(today, tomorrow);
  assert.deepEqual(selectOfferTargets([recent], checked), []);
  assert.deepEqual(selectOfferTargets([], checked), []);
});

test("個別再取得での未検出・商品差し替え・通信失敗・競合を成功扱いしない", async () => {
  const offer = parseRakutenOffer(target.source_item_id, response);
  assert.ok(offer);
  let writes = 0;
  const save = async () => { writes++; return false; };
  const deadline = Date.now() + 60_000;
  const missing = await refreshOffers([target], async () => null, save, deadline);
  const changed = await refreshOffers([target], async () => ({ ...offer, title: "別商品" }), save, deadline);
  const failed = await refreshOffers([target], async () => { throw new Error("timeout"); }, save, deadline);
  const skipped = await refreshOffers([target], async () => offer, save, Date.now());
  assert.equal(missing.missing, 1);
  assert.equal(changed.changed, 1);
  assert.equal(failed.errors, 1);
  assert.equal(skipped.attempted, 0);
  assert.equal(writes, 0);
  const conflict = await refreshOffers([target], async () => offer, save, deadline);
  assert.equal(writes, 1);
  assert.equal(conflict.conflict, 1);
  assert.equal(conflict.updated, 0);
});

test("楽天市場URLを楽天アフィリエイト直リンクにする", () => {
  const url = buildRakutenAffiliateUrl(
    "https://search.rakuten.co.jp/search/mall/%E5%8C%85%E4%B8%81/",
    "01234567.89abcdef.01234568.89abcdef",
  );
  const parsed = new URL(url);

  assert.equal(parsed.hostname, "hb.afl.rakuten.co.jp");
  assert.equal(
    parsed.pathname,
    "/hgc/01234567.89abcdef.01234568.89abcdef/",
  );
  assert.equal(
    parsed.searchParams.get("pc"),
    "https://search.rakuten.co.jp/search/mall/%E5%8C%85%E4%B8%81/",
  );
  assert.equal(parsed.searchParams.get("m"), parsed.searchParams.get("pc"));
});

test("楽天市場外のURLは直リンク生成を拒否する", () => {
  assert.throws(
    () =>
      buildRakutenAffiliateUrl(
        "https://example.com/item",
        "01234567.89abcdef.01234568.89abcdef",
      ),
    /楽天市場のHTTPS URLではありません/,
  );
});

test("楽天の送料・セール・商品別ポイント情報をRawProductへ変換する", () => {
  const itemUrl = "https://item.rakuten.co.jp/shop/item-1/";
  const affiliateUrl = buildRakutenAffiliateUrl(
    itemUrl,
    "01234567.89abcdef.01234568.89abcdef",
  );
  const product = rakutenItemToRawProduct(
    {
      itemCode: "shop:item-1",
      itemName: "燕三条 ステンレス鍋",
      itemCaption: "日本製",
      itemUrl: affiliateUrl,
      affiliateUrl,
      itemPrice: 5500,
      mediumImageUrls: ["https://example.com/image.jpg?_ex=128x128"],
      reviewCount: 20,
      reviewAverage: 4.5,
      affiliateRate: 2,
      postageFlag: 1,
      startTime: "2026-07-25 20:00",
      endTime: "2026-07-28 01:59",
      pointRate: 5,
      pointRateStartTime: "2026-07-25 20:00",
      pointRateEndTime: "2026-07-30 09:59",
    },
    "kitchen",
    3,
  );

  assert.equal(product.postageIncluded, true);
  assert.equal(product.affiliateUrl, affiliateUrl);
  assert.equal(product.itemUrl, itemUrl);
  assert.equal(product.saleStartAt, "2026-07-25T20:00:00+09:00");
  assert.equal(product.saleEndAt, "2026-07-28T01:59:00+09:00");
  assert.equal(product.pointRate, 5);
  assert.equal(product.pointRateStartAt, "2026-07-25T20:00:00+09:00");
  assert.equal(product.pointRateEndAt, "2026-07-30T09:59:00+09:00");
  assert.equal(product.searchRank, 3);
});

test("不正・未設定の販促値は表示対象にしない", () => {
  const itemUrl = "https://item.rakuten.co.jp/shop/item-2/";
  const product = rakutenItemToRawProduct(
    {
      itemCode: "shop:item-2",
      itemName: "商品",
      itemCaption: "",
      itemUrl,
      affiliateUrl: buildRakutenAffiliateUrl(
        itemUrl,
        "01234567.89abcdef.01234568.89abcdef",
      ),
      itemPrice: 1000,
      postageFlag: 0,
      startTime: "invalid",
      endTime: null,
      pointRate: 1,
    },
    "zakka",
    1,
  );

  assert.equal(product.postageIncluded, false);
  assert.equal(product.saleStartAt, null);
  assert.equal(product.saleEndAt, null);
  assert.equal(product.pointRate, null);
  assert.equal(product.pointRateStartAt, null);
  assert.equal(product.pointRateEndAt, null);
});

test("商品コードと元URLの一致を確認した名称変更だけを非公開・再判定待ちへ戻す", () => {
  const url = "https://item.rakuten.co.jp/shop/tea/";
  const item = { ...target, item_url: url };
  const offer = parseRakutenOffer(item.source_item_id, { ...response, itemName: "緑茶 200g", itemUrl: url });
  assert.ok(offer);
  const update = offerUpdate(item, offer, checked);
  assert.ok(update);
  assert.equal(update.judgment_status, "pending");
  assert.equal(update.is_published, false);
  assert.equal(update.title, "緑茶 200g");
  assert.equal(update.featured_score, 0);
  assert.equal(update.promotion_fetched_at, null);
  assert.equal(update.judgment_input_hash, judgmentInputHash({ ...target, title: offer.title, source: "rakuten" }));
  assert.equal(offerUpdate(item, { ...offer, itemCode: "other:item" }, checked), null);
  assert.equal(offerUpdate(item, { ...offer, itemUrl: url + "other" }, checked), null);
  assert.equal(offerUpdate(item, { ...offer, captionReceived: false }, checked), null);
  assert.equal(offerUpdate(item, { ...offer, itemUrl: null }, checked), null);
  assert.equal(offerUpdate(target, offer, checked), null);
});

test("全体巡回の前に注目、高評価、特集、カテゴリ上位の候補を選ぶ", () => {
  const rest = Array.from({ length: 90 }, (_, i) => ({ ...target, score: 60, featured_score: 65, category_slug: "food", title: "出汁", id: "s" + i }));
  const priority = [
    { ...rest[0], id: "top", featured_score: 90 },
    { ...rest[0], id: "reviews", review_average: 4.5, review_count: 1200 },
    { ...rest[0], id: "rice", title: "令和8年産 無洗米", score: 90 },
    { ...rest[0], id: "stationery", category_slug: "stationery" },
  ];
  const ids = selectOfferTargets([...rest, ...priority], checked);
  assert.equal(ids.length, 30);
  for (const { id } of priority) assert.ok(ids.slice(0, 24).includes(id));
});
