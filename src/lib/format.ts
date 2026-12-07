export function formatPrice(price: number | null): string {
  if (price == null) return "価格情報なし";
  return `¥${price.toLocaleString("ja-JP")}`;
}

const japanDate = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : `${japanDate.format(date)}時点`;
}

export const SOURCE_LABEL = { rakuten: "楽天市場", amazon: "Amazon" } as const;
