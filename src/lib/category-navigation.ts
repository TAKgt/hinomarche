import type { Category } from "./types";

// 表示順だけを変え、収集カテゴリのローテーションは維持する。
export const coreCategories = ["kitchen", "tableware", "towel", "food", "gift", "sweets", "drinks"];

export function navigationCategories(categories: Category[]) {
  return [
    ...coreCategories.flatMap((slug) => categories.filter((category) => category.slug === slug)),
    ...categories.filter(({ slug }) => !coreCategories.includes(slug)),
  ];
}
