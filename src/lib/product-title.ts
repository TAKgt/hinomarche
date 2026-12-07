const PROMOTIONAL_BLOCK =
  /【[^】]+】|〖[^〗]+〗|≪[^≫]+≫|《[^》]+》|＼[^／]+／|\[[^\]]+\]/g;

const PROMOTION_MARKERS =
  /ランキング|ranking|ランクイン|(?:^|総合|ジャンル|楽天|部門|デイリー|週間|月間)\s*第?\d+位|送料無料|送料込|ポイント(?:アップ|消化|\s*\d+倍)|クーポン|\d+%\s*off|セール|\bsale\b|特価|お値打ち|お買い物マラソン|特典|ラッピング|キャンペーン|最大\s*\d+\s*%|注目商品|最短(?:翌日|当日)|即日発送|あす楽|までにお届け|発送時期が選べる|^ふるさと納税$|^公式(?:ショップ|ストア)?$/i;

export function isHometownTax(title: string): boolean {
  return title.includes("ふるさと納税");
}

/**
 * モール由来の期限付き販促文を表示上の商品名から外す。
 * DBの原文と販売先URLは変更しない。
 */
export function displayProductTitle(title: string, maxLength = 48): string {
  const cleaned = title
    .replace(PROMOTIONAL_BLOCK, (block) => {
      const text = block.slice(1, -1).trim().normalize("NFKC");
      return PROMOTION_MARKERS.test(text) ? " " : block;
    })
    .replace(/(?:楽天(?:市場)?(?:ランキング)?|総合|ジャンル|デイリー|週間|月間)\s*第?[0-9０-９]+位(?:獲得|受賞)?[!！★☆]*/g, " ")
    .replace(/高評価[★☆]\s*[0-5](?:\.\d+)?|ポイント(?:\s*\d+倍|消化)|送料無料(?:\s*\([^)]*\))?/g, " ")
    .replace(/^(?:[◎○●★☆♪♫※・!！\s]|注目商品|目玉商品|公式ショップ|正規品\s|(?:365日)?最短翌日お届け)+/, "")
    .replace(/(?:^|\s)(?:お中元|お歳暮|夏ギフト|冬ギフト|セール)(?=\s|$)/g, " ")
    .replace(/(?:^|\s)(水|茶|米)\s+(?=\S+\1(?:\s|$))/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[\s/|｜]+$/, "")
    .trim();

  const name = cleaned || title.trim();
  if (name.length <= maxLength) return name;

  const candidate = name.slice(0, maxLength - 1).replace(/[\uD800-\uDBFF]$/, "");
  const breakAt = Math.max(
    candidate.lastIndexOf(" "),
    candidate.lastIndexOf("、"),
    candidate.lastIndexOf("/"),
  );
  const end = breakAt >= Math.floor(maxLength * 0.55) ? breakAt : candidate.length;
  return `${candidate.slice(0, end).trim()}…`;
}
