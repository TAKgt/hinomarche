import type { MetadataRoute } from "next";
import { assessProductIndexQuality } from "./product-index-quality";
import type { Product, PublicProductComparison } from "./types";

export function productSitemapEntries(
  products: Product[],
  baseUrl: string,
  now = new Date(),
  comparisons: ReadonlyMap<string, PublicProductComparison> = new Map(),
): MetadataRoute.Sitemap {
  return products.flatMap((product) => {
    const comparison = comparisons.get(product.id);
    if (!comparison) return [];
    const quality = assessProductIndexQuality(product, now, comparison);
    if (!quality.indexable || !quality.lastConfirmedAt) return [];
    const updated = Date.parse(comparison.updatedAt);
    const confirmed = Date.parse(quality.lastConfirmedAt);
    return [{
      url: `${baseUrl}/product/${product.id}`,
      lastModified: new Date(updated > confirmed ? updated : confirmed),
    }];
  });
}
