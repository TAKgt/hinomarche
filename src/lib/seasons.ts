// 販促語を除く前の商品名で判定する。通年使える「うなぎ」「そうめん」自体は除外しない。
const occasions = [
  { pattern: /お?中元|夏ギフト|暑中見舞|残暑見舞|丑の日|お盆ギフト/, months: [6, 7, 8] },
  { pattern: /お?歳暮|クリスマス|年末ギフト/, months: [11, 12] },
  { pattern: /おせち|年末年始|お正月|お年賀/, months: [11, 12, 1] },
  { pattern: /冬ギフト|寒中見舞/, months: [11, 12, 1, 2] },
  { pattern: /バレンタイン/, months: [1, 2] },
  { pattern: /ホワイトデー|卒業祝|入学祝|新生活/, months: [2, 3, 4] },
  { pattern: /母の日/, months: [4, 5] },
  { pattern: /父の日/, months: [5, 6] },
  { pattern: /敬老の日/, months: [8, 9] },
];

export function japanMonth(now: Date): number {
  return new Date(now.getTime() + 9 * 3_600_000).getUTCMonth() + 1;
}

export function seasonalPriority(title: string, month: number): number {
  const matching = occasions.filter(({ pattern }) => pattern.test(title));
  if (matching.length) {
    return matching.every(({ months }) => months.includes(month)) ? 2 : -1;
  }
  if ([11, 12, 1, 2].includes(month) && /鍋|保温|新米|加湿|乾燥対策|湯たんぽ|毛布/.test(title)) return 1;
  if ([3, 4, 5].includes(month) && /桜柄|お花見|弁当箱/.test(title)) return 1;
  if ([6, 7, 8].includes(month) && /日傘|冷感|水出し|そうめん|素麺/.test(title)) return 1;
  if ([9, 10].includes(month) && /新米|栗菓子|秋の味覚/.test(title)) return 1;
  return 0;
}

// 新しい年産を探し始める月はサイトの編集方針。商品自体の年産は推測しない。
export function riceHarvestYear(now: Date) {
  const japan = new Date(now.getTime() + 9 * 3600000);
  return japan.getUTCFullYear() - (japanMonth(now) < 9 ? 1 : 0);
}

/** 既存の検索枠内で、初期データの年産と贈答の時期だけを切り替える。 */
export function seasonalKeyword(keyword: string, slug: string, now: Date) {
  const month = japanMonth(now);
  let query = keyword;
  if (slug === "food" && /米/.test(query)) {
    query = query.replace(/令和[0-9０-９]+年産/g, "令和" + (riceHarvestYear(now) - 2018) + "年産");
  }
  if (slug === "food" || slug === "gift") {
    const occasion = [11, 12].includes(month) ? "お歳暮" : [6, 7, 8].includes(month) ? "お中元" : "";
    query = query.replace(/お中元|お歳暮/g, occasion);
    if ([11, 12, 1, 2].includes(month) && query.includes("そうめん")) {
      query = slug === "food" ? "鍋つゆ 国産" : "鍋セット 国産 ギフト";
    }
  }
  return query.replace(/\s+/g, " ").trim();
}
