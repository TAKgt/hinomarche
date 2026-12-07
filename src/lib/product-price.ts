import type { Product } from "./types";

export const PRICE_MAX_AGE_DAYS = 30;

export function earliestPriceDate(now: Date): Date {
  return new Date(now.getTime() - PRICE_MAX_AGE_DAYS * 86_400_000);
}

export function hasFreshPrice(
  product: Pick<Product, "price" | "priceUpdatedAt">,
  now = new Date(),
): product is { price: number; priceUpdatedAt: string } {
  if (product.price == null || !Number.isFinite(product.price) || product.price <= 0) {
    return false;
  }
  const time = Date.parse(product.priceUpdatedAt ?? "");
  return time >= earliestPriceDate(now).getTime() && time <= now.getTime();
}
