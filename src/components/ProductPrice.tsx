import type { Product } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/format";
import { hasFreshPrice } from "@/lib/product-price";
import { isHometownTax } from "@/lib/product-title";

export function ProductPrice({
  product,
  className,
}: {
  product: Product;
  className: string;
}) {
  const donation = isHometownTax(product.title);
  const label = donation ? "ふるさと納税の寄付額" : "価格";
  if (!hasFreshPrice(product)) {
    return (
      <p className="mt-2 text-xs leading-relaxed text-sumi-soft">
        {label}は販売先でご確認ください
      </p>
    );
  }
  return (
    <div className={className}>
      {donation && <p className="font-sans text-xs font-normal text-sumi-soft">{label}</p>}
      <p>{formatPrice(product.price)}</p>
      <p className="mt-1 font-sans text-[11px] font-normal leading-relaxed text-sumi-soft">
        {formatDate(product.priceUpdatedAt)}
      </p>
    </div>
  );
}
