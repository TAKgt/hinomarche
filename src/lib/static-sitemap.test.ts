import assert from "node:assert/strict";
import test from "node:test";
import { staticSitemapEntries } from "./static-sitemap";

test("静的・集約ページのsitemapへ推測日時と無効な優先度を出さない", () => {
  const entries = staticSitemapEntries("https://example.com", [
    {
      slug: "kitchen",
      name: "キッチン",
      searchKeywords: [],
      isActive: true,
    },
  ]);

  assert.equal(entries.length > 1, true);
  assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
  for (const slug of ["rice-cooker-country", "green-tea-origin"]) {
    assert.ok(entries.some(({ url }) => url === `https://example.com/feature/${slug}`));
  }
  for (const entry of entries) {
    assert.equal("lastModified" in entry, false);
    assert.equal("changeFrequency" in entry, false);
    assert.equal("priority" in entry, false);
  }
});

test("解説記事から参照する産地・商品特集のURLは実在し、見出しと出典がそろう", async () => {
  const { ORIGIN_GUIDES } = await import("./origin-guides");
  const { FEATURE_STORIES } = await import("./feature-stories");
  const { navigationCategories } = await import("./category-navigation");
  const categories = ["computer", "food", "tableware", "kitchen"].map((slug) => ({
    slug, name: slug, isActive: true, searchKeywords: [],
  }));
  const base = "https://example.com";
  const paths = new Set(staticSitemapEntries(base, categories).map(({ url }) => url));
  assert.equal(FEATURE_STORIES[0].slug, "japanese-towel-regions");
  assert.deepEqual(navigationCategories(categories).map(c => c.slug), ["kitchen", "tableware", "food", "computer"]);
  assert.equal(categories[0].slug, "computer");
  for (const guide of ORIGIN_GUIDES) {
    assert.ok(paths.has(base + "/feature/" + guide.slug));
    assert.ok(guide.related.length && guide.sections.every(({ heading }) => heading.trim()));
    for (const link of guide.related) assert.ok(paths.has(base + link.href), link.href);
    for (const source of [guide.source, ...(guide.moreSources ?? [])]) {
      assert.equal(new URL(source.href).protocol, "https:");
    }
  }
});
